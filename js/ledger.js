/**
 * AgriTrace 360 - L3 Ledger Engine & L4 Append-Only Ledger Store
 *
 * Layered Architecture Mapping (Fig. 1):
 * - L3 Ledger engine (ledger.js):
 *     1. SHA-256 hashing      : h = SHA256(block)
 *     2. Parent-hash linking  : prev = h(parent)
 *     3. Chain verification   : Recompute and compare
 *     Interfaces: W3 (Append request), R4 (Chain integrity check), W4 (Block write and read)
 * - L4 Ledger store (append-only):
 *     Block 0 (Genesis) <- Block 1 (prev = h(B0)) <- Block 2 (prev = h(B1)) ...
 */

(function (globalScope) {
  "use strict";

  const GENESIS_PREV_HASH = "0x0000000000000000000000000000000000000000000000000000000000000000";
  const L4_BLOCKS_KEY = "agritrace_l4_blocks_v5";
  const L4_PROFILES_KEY = "agritrace_l4_profiles_v5";

  // In-memory fallback if localStorage is unavailable (e.g., restricted sandbox)
  const memoryFallback = {
    blocks: [],
    profiles: {}
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function canonicalize(value) {
    if (value === null || typeof value !== "object") {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map(canonicalize);
    }
    const sorted = {};
    Object.keys(value)
      .sort()
      .forEach((key) => {
        if (value[key] !== undefined) {
          sorted[key] = canonicalize(value[key]);
        }
      });
    return sorted;
  }

  function canonicalStringify(value) {
    return JSON.stringify(canonicalize(value));
  }

  function utf8ToBytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const encoded = unescape(encodeURIComponent(str));
    const bytes = [];
    for (let i = 0; i < encoded.length; i++) {
      bytes.push(encoded.charCodeAt(i));
    }
    return bytes;
  }

  function readStorageJson(key, fallback) {
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(key);
        if (raw) {
          return JSON.parse(raw);
        }
      }
    } catch (e) {
      console.warn("L4 storage read fallback:", e);
    }
    return fallback;
  }

  function writeStorageJson(key, value) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.warn("L4 storage write fallback:", e);
    }
  }

  /* ==========================================================================
     L4 LEDGER STORE (APPEND-ONLY)
     Only exposes read operations and append(block). Existing blocks are immutable.
     ========================================================================== */
  const LedgerStore = {
    GENESIS_PREV_HASH,

    readAll() {
      const stored = readStorageJson(L4_BLOCKS_KEY, null);
      if (Array.isArray(stored)) {
        memoryFallback.blocks = stored;
        return deepClone(stored);
      }
      return deepClone(memoryFallback.blocks);
    },

    readBlock(index) {
      const blocks = this.readAll();
      return blocks[index] ? deepClone(blocks[index]) : null;
    },

    readByBatch(batchId) {
      if (!batchId) return [];
      const target = String(batchId).trim().toLowerCase();
      return this.readAll()
        .filter((b) => b.type === "BATCH_STAGE" && String(b.batchId).toLowerCase() === target)
        .sort((a, b) => a.stageIndex - b.stageIndex);
    },

    getHead() {
      const blocks = this.readAll();
      return blocks.length > 0 ? deepClone(blocks[blocks.length - 1]) : null;
    },

    /**
     * W4: Append-only block write. Enforces sequential index and parent-hash linkage.
     */
    append(block) {
      const blocks = this.readAll();
      const expectedIndex = blocks.length;

      if (block.index !== expectedIndex) {
        throw new Error(`L4 Append Rejected: Expected block index ${expectedIndex}, got ${block.index}.`);
      }

      if (expectedIndex === 0) {
        if (block.prevHash !== GENESIS_PREV_HASH) {
          throw new Error("L4 Append Rejected: Block 0 (Genesis) must reference zero parent hash.");
        }
      } else {
        const parent = blocks[expectedIndex - 1];
        if (block.prevHash !== parent.hash) {
          throw new Error(
            `L4 Append Rejected: Block ${expectedIndex} prevHash (${block.prevHash}) does not match parent Block ${parent.index} hash (${parent.hash}).`
          );
        }
      }

      const sealed = deepClone(block);
      blocks.push(sealed);
      memoryFallback.blocks = blocks;
      writeStorageJson(L4_BLOCKS_KEY, blocks);
      return deepClone(sealed);
    },

    readProfiles() {
      const stored = readStorageJson(L4_PROFILES_KEY, null);
      if (stored && typeof stored === "object" && !Array.isArray(stored)) {
        memoryFallback.profiles = stored;
        return deepClone(stored);
      }
      return deepClone(memoryFallback.profiles);
    },

    readProfile(batchId) {
      const profiles = this.readProfiles();
      const key = Object.keys(profiles).find((k) => k.toLowerCase() === String(batchId).trim().toLowerCase());
      return key ? deepClone(profiles[key]) : null;
    },

    saveProfile(profile) {
      const profiles = this.readProfiles();
      profiles[profile.id] = deepClone(profile);
      memoryFallback.profiles = profiles;
      writeStorageJson(L4_PROFILES_KEY, profiles);
      return deepClone(profile);
    },

    hasData() {
      return this.readAll().length > 0;
    },

    resetForTest() {
      memoryFallback.blocks = [];
      memoryFallback.profiles = {};
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.removeItem(L4_BLOCKS_KEY);
          localStorage.removeItem(L4_PROFILES_KEY);
        }
      } catch (e) {}
    }
  };

  /* ==========================================================================
     L3 LEDGER ENGINE (ledger.js)
     1. SHA-256 hashing: h = SHA256(block)
     2. Parent-hash linking: prev = h(parent)
     3. Chain verification: Recompute and compare
     ========================================================================== */
  const LedgerEngine = {
    GENESIS_PREV_HASH,
    Store: LedgerStore,

    /**
     * UTF-8 safe pure-JS SHA-256 implementation matching Web Crypto digest output bit-for-bit.
     */
    sha256Fallback(str) {
      function rightRotate(value, amount) {
        return (value >>> amount) | (value << (32 - amount));
      }

      const bytes = utf8ToBytes(str);
      const bitLength = bytes.length * 8;
      const words = [];

      const hash = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
      ];

      const k = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
      ];

      bytes.push(0x80);
      while (bytes.length % 64 !== 56) {
        bytes.push(0x00);
      }

      for (let i = 0; i < bytes.length; i++) {
        words[i >> 2] = (words[i >> 2] || 0) | (bytes[i] << ((3 - (i % 4)) * 8));
      }

      const maxWord = Math.pow(2, 32);
      words.push(Math.floor(bitLength / maxWord) | 0);
      words.push(bitLength | 0);

      for (let j = 0; j < words.length; j += 16) {
        const w = words.slice(j, j + 16);
        const oldHash = hash.slice(0);

        for (let i = 0; i < 64; i++) {
          const w15 = w[i - 15] || 0;
          const w2 = w[i - 2] || 0;
          const a = hash[0];
          const e = hash[4];
          const s1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
          const ch = (e & hash[5]) ^ (~e & hash[6]);
          const wi =
            i < 16
              ? w[i] || 0
              : ((w[i - 16] || 0) +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  (w[i - 7] || 0) +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0;
          w[i] = wi;

          const temp1 = (hash[7] + s1 + ch + k[i] + wi) | 0;
          const s0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
          const maj = (a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]);
          const temp2 = (s0 + maj) | 0;

          hash[7] = hash[6];
          hash[6] = hash[5];
          hash[5] = hash[4];
          hash[4] = (hash[3] + temp1) | 0;
          hash[3] = hash[2];
          hash[2] = hash[1];
          hash[1] = hash[0];
          hash[0] = (temp1 + temp2) | 0;
        }

        for (let i = 0; i < 8; i++) {
          hash[i] = (hash[i] + oldHash[i]) | 0;
        }
      }

      let out = "0x";
      for (let i = 0; i < 8; i++) {
        for (let bIdx = 3; bIdx >= 0; bIdx--) {
          const byte = (hash[i] >>> (bIdx * 8)) & 0xff;
          out += byte.toString(16).padStart(2, "0");
        }
      }
      return out;
    },

    /**
     * L3.1: SHA-256 hashing -> h = SHA256(stringData)
     */
    async hashData(stringData) {
      try {
        const cryptoObj = typeof window !== "undefined" ? window.crypto : globalScope.crypto;
        if (cryptoObj && cryptoObj.subtle && typeof TextEncoder !== "undefined") {
          const utf8 = new TextEncoder().encode(stringData);
          const hashBuffer = await cryptoObj.subtle.digest("SHA-256", utf8);
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          return "0x" + hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
        }
      } catch (e) {
        // Fallback when crypto.subtle is unavailable (e.g., insecure context)
      }
      return this.sha256Fallback(stringData);
    },

    /**
     * Extracts deterministic hashable body of a block (excludes `hash` itself).
     */
    getHashableBlockBody(block) {
      return {
        index: block.index,
        type: block.type,
        batchId: block.batchId,
        stageIndex: block.stageIndex,
        timestamp: block.timestamp,
        prevHash: block.prevHash,
        stagePrevHash: block.stagePrevHash,
        data: block.data,
        nonce: block.nonce
      };
    },

    /**
     * L3.1: h = SHA256(block)
     */
    async computeBlockHash(block) {
      const canonical = canonicalStringify(this.getHashableBlockBody(block));
      return this.hashData(canonical);
    },

    /**
     * Ensures Block 0 (Genesis) exists in L4 Ledger store.
     */
    async ensureGenesis() {
      const existing = LedgerStore.readAll();
      if (existing.length > 0) {
        return existing[0];
      }

      const genesisBody = {
        index: 0,
        type: "GENESIS",
        batchId: "SYSTEM_GENESIS",
        stageIndex: 0,
        timestamp: "2026-10-01T00:00:00.000Z",
        prevHash: GENESIS_PREV_HASH,
        stagePrevHash: GENESIS_PREV_HASH,
        data: {
          title: "AgriTrace 360 Genesis Block",
          protocol: "SHA-256 Append-Only Provenance Ledger",
          network: "Browser Client-Side Runtime"
        },
        nonce: 0
      };
      const hash = await this.computeBlockHash(genesisBody);
      return LedgerStore.append({ ...genesisBody, hash });
    },

    /**
     * W3 Append request:
     * 1. SHA-256 hashing (h = SHA256(block))
     * 2. Parent-hash linking (prev = h(parent))
     * 3. W4 Block write to L4 append-only store
     */
    async appendStageBlock(batchId, stageData) {
      await this.ensureGenesis();

      // W4: Read parent block & previous batch stage block from L4
      const head = LedgerStore.getHead();
      const batchBlocks = LedgerStore.readByBatch(batchId);
      const prevBatchBlock = batchBlocks.length > 0 ? batchBlocks[batchBlocks.length - 1] : null;

      const blockBody = {
        index: head.index + 1,
        type: "BATCH_STAGE",
        batchId,
        stageIndex: stageData.stageIndex,
        timestamp: stageData.recordedAt || new Date().toISOString(),
        prevHash: head.hash, // L3.2: prev = h(parent) in L4 chain
        stagePrevHash: prevBatchBlock ? prevBatchBlock.hash : GENESIS_PREV_HASH,
        data: {
          id: stageData.id || `stage-${stageData.stageIndex}`,
          stageIndex: stageData.stageIndex,
          title: stageData.title,
          facility: stageData.facility,
          location: stageData.location,
          date: stageData.date,
          time: stageData.time,
          operator: stageData.operator || "Verified Facility Node",
          status: stageData.status || "completed",
          badge: stageData.badge || "Verified",
          icon: stageData.icon || "check-circle",
          metrics: stageData.metrics || [],
          notes: stageData.notes || "",
          certificates: stageData.certificates || [],
          temperatureC: typeof stageData.temperatureC === "number" ? stageData.temperatureC : null,
          humidityPct: typeof stageData.humidityPct === "number" ? stageData.humidityPct : null
        },
        nonce: typeof stageData.nonce === "number" ? stageData.nonce : Math.floor(Math.random() * 1000000)
      };

      // L3.1: h = SHA256(block)
      const hash = await this.computeBlockHash(blockBody);
      const sealedBlock = { ...blockBody, hash };

      // W4: Append-only write to L4
      return LedgerStore.append(sealedBlock);
    },

    /**
     * Backward-compatible helper for creating a single hash payload.
     */
    async createBlock(batchId, stageIndex, title, facility, operator, prevHash, extraData = {}) {
      const timestamp = new Date().toISOString();
      const payload = canonicalStringify({
        batchId,
        stageIndex,
        title,
        facility,
        operator,
        prevHash,
        extraData,
        timestamp,
        nonce: Math.floor(Math.random() * 1000000)
      });
      const blockHash = await this.hashData(payload);
      return { blockHash, prevHash, timestamp, payload };
    },

    /**
     * W3: Mints a batch profile + sequentially appends its stage blocks to L4.
     */
    async mintBatch(batchProfile, stagesData) {
      await this.ensureGenesis();

      const existing = LedgerStore.readProfile(batchProfile.id);
      if (existing) {
        throw new Error(`Batch ${batchProfile.id} already exists in ledger.`);
      }

      const appendedBlocks = [];
      for (let i = 0; i < stagesData.length; i++) {
        const block = await this.appendStageBlock(batchProfile.id, stagesData[i]);
        appendedBlocks.push(block);
      }

      LedgerStore.saveProfile({
        ...batchProfile,
        stageCount: appendedBlocks.length
      });

      return this.getBatchById(batchProfile.id);
    },

    /**
     * Updates non-cryptographic batch display metadata (statusLabel, telemetryHistory, tipCount)
     * without mutating any sealed blocks in L4.
     */
    updateBatchProfile(batchId, patch) {
      const profile = LedgerStore.readProfile(batchId);
      if (!profile) return null;
      const updated = { ...profile, ...patch };
      return LedgerStore.saveProfile(updated);
    },

    incrementFarmerTip(batchId) {
      const profile = LedgerStore.readProfile(batchId);
      if (!profile || !profile.farmer) return null;
      profile.farmer.tipCount = (profile.farmer.tipCount || 0) + 1;
      LedgerStore.saveProfile(profile);
      return this.getBatchById(batchId);
    },

    /**
     * Reconstructs a batch view model from its profile + L4 append-only blocks.
     */
    hydrateBatch(profile, blocks) {
      if (!profile) return null;
      const stageBlocks = (blocks || []).slice().sort((a, b) => a.stageIndex - b.stageIndex);
      const stages = stageBlocks.map((b) => ({
        ...b.data,
        blockIndex: b.index,
        blockHash: b.hash,
        prevHash: b.stagePrevHash,
        ledgerPrevHash: b.prevHash,
        timestamp: b.timestamp
      }));

      const stageCount = stages.length;
      const isRetail = stageCount >= 5 || profile.status === "retail";

      return {
        ...profile,
        status: isRetail ? "retail" : "transit",
        statusLabel: profile.statusLabel || (isRetail ? "Available on Shelf" : `In Transit (Stage ${stageCount}/5)`),
        stages
      };
    },

    getBatchById(batchId) {
      if (!batchId) return null;
      const profile = LedgerStore.readProfile(batchId);
      if (!profile) return null;
      const blocks = LedgerStore.readByBatch(profile.id);
      return this.hydrateBatch(profile, blocks);
    },

    getAllBatches() {
      const profiles = LedgerStore.readProfiles();
      const allBlocks = LedgerStore.readAll();
      const blocksByBatch = {};

      allBlocks.forEach((b) => {
        if (b.type === "BATCH_STAGE") {
          if (!blocksByBatch[b.batchId]) blocksByBatch[b.batchId] = [];
          blocksByBatch[b.batchId].push(b);
        }
      });

      return Object.values(profiles)
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0))
        .map((profile) => this.hydrateBatch(profile, blocksByBatch[profile.id] || []));
    },

    getAllBlocks() {
      return LedgerStore.readAll();
    },

    /**
     * Computes a real SHA-256 Merkle root over an array of hex hashes.
     */
    async computeMerkleRoot(hashes) {
      if (!hashes || hashes.length === 0) return GENESIS_PREV_HASH;
      let level = hashes.slice();
      while (level.length > 1) {
        const nextLevel = [];
        for (let i = 0; i < level.length; i += 2) {
          const left = level[i];
          const right = level[i + 1] || left;
          nextLevel.push(await this.hashData(`${left}:${right}`));
        }
        level = nextLevel;
      }
      return level[0];
    },

    /**
     * L3.3: Chain verification — Recompute and compare for a single block against its parent.
     */
    async verifyBlock(block, parentBlock) {
      if (!block) {
        return { valid: false, reason: "Missing block." };
      }

      const expectedPrevHash = block.index === 0 ? GENESIS_PREV_HASH : parentBlock ? parentBlock.hash : null;
      if (!expectedPrevHash || block.prevHash !== expectedPrevHash) {
        return {
          valid: false,
          index: block.index,
          reason: `Parent-hash mismatch at Block ${block.index}: expected ${expectedPrevHash}, found ${block.prevHash}.`
        };
      }

      const recomputedHash = await this.computeBlockHash(block);
      if (recomputedHash !== block.hash) {
        return {
          valid: false,
          index: block.index,
          storedHash: block.hash,
          recomputedHash,
          reason: `Hash mismatch at Block ${block.index}: recomputed SHA-256 (${recomputedHash.slice(0, 14)}...) != stored (${String(block.hash).slice(0, 14)}...).`
        };
      }

      return {
        valid: true,
        index: block.index,
        storedHash: block.hash,
        recomputedHash
      };
    },

    /**
     * R4: Full L4 Ledger Integrity Check (Block 0 Genesis -> Block N).
     * Recomputes SHA-256(block) and compares parent-hash links across every block.
     */
    async verifyFullLedger() {
      const blocks = LedgerStore.readAll();
      if (blocks.length === 0) {
        return {
          valid: false,
          totalBlocks: 0,
          verifiedCount: 0,
          reason: "L4 Ledger store is empty (missing Genesis block).",
          merkleRoot: GENESIS_PREV_HASH,
          blockResults: []
        };
      }

      const blockResults = [];
      let firstFailure = null;

      for (let i = 0; i < blocks.length; i++) {
        const current = blocks[i];
        const parent = i === 0 ? null : blocks[i - 1];
        const res = await this.verifyBlock(current, parent);
        blockResults.push(res);
        if (!res.valid && !firstFailure) {
          firstFailure = res;
        }
      }

      const verifiedCount = blockResults.filter((r) => r.valid).length;
      const merkleRoot = await this.computeMerkleRoot(blocks.map((b) => b.hash));

      return {
        valid: !firstFailure,
        totalBlocks: blocks.length,
        verifiedCount,
        brokenIndex: firstFailure ? firstFailure.index : null,
        reason: firstFailure ? firstFailure.reason : null,
        latestHash: blocks[blocks.length - 1].hash,
        merkleRoot,
        blockResults
      };
    },

    /**
     * R4: Chain integrity check for a batch (Recompute and compare).
     * Verifies L4 block hashes, L4 parent-hash pointers, stage-to-stage prevHash links,
     * and consistency of any supplied batch view object.
     */
    async verifyBatchChain(batchOrId) {
      const batchId = typeof batchOrId === "string" ? batchOrId : batchOrId?.id;
      if (!batchId) {
        return { valid: false, reason: "No batch identifier provided." };
      }

      const allBlocks = LedgerStore.readAll();
      const batchBlocks = allBlocks
        .filter((b) => b.type === "BATCH_STAGE" && String(b.batchId).toLowerCase() === String(batchId).toLowerCase())
        .sort((a, b) => a.stageIndex - b.stageIndex);

      if (batchBlocks.length === 0) {
        return { valid: false, reason: `No blocks found in L4 Ledger store for batch ${batchId}.` };
      }

      const recomputedChecks = [];

      // 1. Verify Genesis block exists and is valid
      if (allBlocks[0]) {
        const genesisCheck = await this.verifyBlock(allBlocks[0], null);
        if (!genesisCheck.valid) {
          return {
            valid: false,
            brokenIndex: 0,
            reason: `Genesis integrity failure: ${genesisCheck.reason}`,
            blockCount: batchBlocks.length
          };
        }
      }

      // 2. Verify every stage block for this batch by recomputing SHA-256 and checking parent links
      for (let i = 0; i < batchBlocks.length; i++) {
        const blk = batchBlocks[i];
        const l4Parent = blk.index > 0 ? allBlocks[blk.index - 1] : null;
        const blockCheck = await this.verifyBlock(blk, l4Parent);
        recomputedChecks.push(blockCheck);

        if (!blockCheck.valid) {
          return {
            valid: false,
            brokenIndex: blk.index,
            stageIndex: blk.stageIndex,
            reason: blockCheck.reason,
            blockCount: batchBlocks.length,
            recomputedChecks
          };
        }

        // Check batch-level parent link: stage 1 -> GENESIS_PREV_HASH, stage k -> stage k-1 hash
        const expectedStagePrev = i === 0 ? GENESIS_PREV_HASH : batchBlocks[i - 1].hash;
        if (blk.stagePrevHash !== expectedStagePrev) {
          return {
            valid: false,
            brokenIndex: blk.index,
            stageIndex: blk.stageIndex,
            reason: `Broken stage parent-hash link at Stage ${blk.stageIndex} (Block #${blk.index}).`,
            blockCount: batchBlocks.length,
            recomputedChecks
          };
        }

        // If caller passed an in-memory batch object, verify its stages weren't tampered in memory
        if (typeof batchOrId === "object" && Array.isArray(batchOrId.stages)) {
          const uiStage = batchOrId.stages[i];
          if (uiStage) {
            if (uiStage.blockHash !== blk.hash || uiStage.prevHash !== blk.stagePrevHash || uiStage.facility !== blk.data.facility || uiStage.title !== blk.data.title) {
              return {
                valid: false,
                brokenIndex: blk.index,
                stageIndex: blk.stageIndex,
                reason: `Stage ${blk.stageIndex} payload mismatch between presentation data and sealed L4 Block #${blk.index}.`,
                blockCount: batchBlocks.length,
                recomputedChecks
              };
            }
          }
        }
      }

      const merkleRoot = await this.computeMerkleRoot(batchBlocks.map((b) => b.hash));

      return {
        valid: true,
        blockCount: batchBlocks.length,
        verifiedCount: recomputedChecks.length,
        latestHash: batchBlocks[batchBlocks.length - 1].hash,
        merkleRoot,
        recomputedChecks,
        consensus: "SHA-256 Recompute & Compare + Parent-Hash Linkage Verified (L3 -> L4)"
      };
    }
  };

  globalScope.LedgerStore = LedgerStore;
  globalScope.LedgerEngine = LedgerEngine;
})(typeof window !== "undefined" ? window : globalThis);
