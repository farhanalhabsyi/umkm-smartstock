const CATEGORY_PREFIX_OVERRIDES = {
  makanan: "MKN",
  minuman: "MNM",
  sembako: "SMB",
  "makanan ringan": "MKR",
  "kebutuhan rumah tangga": "KRT",
  "perawatan tubuh": "PRW",
  "alat tulis": "ATK",
  "alat tulis kantor": "ATK",
  "bumbu dapur": "BMB",
  "bahan kue": "BHK",
  "frozen food": "FRZ",
  "makanan beku": "MKB",
  "perlengkapan bayi": "BYI",
  elektronik: "ELK",
  kosmetik: "KSM",
  kecantikan: "KCN",
  kesehatan: "KSH",
  obat: "OBT",
  pakaian: "PKN",
  snack: "SNK",
  camilan: "CML",
  rokok: "RKK",
  buah: "BUH",
  sayur: "SYR",
  sayuran: "SYR",
  susu: "SSU",
  kopi: "KPI",
  teh: "TEH",
};

const STOP_WORDS = new Set(["dan", "atau", "di", "ke", "dari", "yang", "untuk"]);

function deriveCategoryPrefix(categoryName) {
  if (typeof categoryName !== "string") return "PRD";

  const cleaned = categoryName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "PRD";

  if (CATEGORY_PREFIX_OVERRIDES[cleaned]) {
    return CATEGORY_PREFIX_OVERRIDES[cleaned];
  }

  const rawWords = cleaned.split(" ").filter(Boolean);
  const filteredWords = rawWords.filter((word) => !STOP_WORDS.has(word));
  const activeWords = filteredWords.length > 0 ? filteredWords : rawWords;

  if (activeWords.length >= 3) {
    return activeWords
      .slice(0, 3)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  if (activeWords.length === 2) {
    const [w1, w2] = activeWords;
    const w1Consonants = w1.slice(1).replace(/[aeiou]/g, "");
    const midChar = w1Consonants[0] || w1[1] || w2[1] || "X";
    return `${w1[0]}${midChar}${w2[0]}`.toUpperCase();
  }

  const letters = activeWords[0].replace(/[^a-z]/g, "");
  if (!letters) return "PRD";
  if (letters.length <= 3) {
    return letters.toUpperCase().padEnd(3, "X");
  }

  const consonants = letters.slice(1).replace(/[aeiou]/g, "");
  let prefix = letters[0] + consonants.slice(0, 2);

  if (prefix.length < 3) {
    for (const ch of letters.slice(1)) {
      if (prefix.length >= 3) break;
      if (!prefix.slice(1).includes(ch)) {
        prefix += ch;
      }
    }
  }

  while (prefix.length < 3) {
    prefix += letters[prefix.length] || "X";
  }

  return prefix.slice(0, 3).toUpperCase();
}

function formatProductCode(number, prefix = "PRD") {
  const safePrefix =
    typeof prefix === "string" && /^[A-Z0-9]{2,10}$/.test(prefix.trim().toUpperCase())
      ? prefix.trim().toUpperCase()
      : "PRD";
  return `${safePrefix}-${String(number).padStart(3, "0")}`;
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getNextNumberForPrefix(existingCodes, prefix = "PRD") {
  const pattern = new RegExp(`^${escapeRegex(prefix)}-(\\d+)$`, "i");
  let maxNum = 0;

  for (const rawCode of existingCodes) {
    const match = pattern.exec(String(rawCode || "").trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isSafeInteger(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  return maxNum + 1;
}

module.exports = {
  deriveCategoryPrefix,
  formatProductCode,
  getNextNumberForPrefix,
};
