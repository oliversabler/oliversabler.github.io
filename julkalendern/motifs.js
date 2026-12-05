// One character is one pixel. Dots leave the hatch colour visible.
const hatchMotifs = [
  ["Polkagris", "..WWRR/...WRRWW/..RR..WW/..RR..RR/......RR/......WW/......WW/......RR/......RR/......WW/......WW"],
  ["Nalle", ".BB....BB/BTBBBBBBTB/.BBBBBBBB/.BKBBBBKB/..BBTTBB/..BTKKTB/...BBBB/.BBBBBBBB/BBBTBBTBBB/..BTTTTB/..BBBBBB/.BBB..BBB"],
  ["Julstrumpa", "....WWWWWW/....WIIWWW/.....RRRR/.....RRWR/.....RRRR/.....RRRR/...RRRRRR/.WWRRRRRR/WWWRRRRR/.RRRRRR"],
  ["Leksakståg", "......RRRRR/..KK...YIY/..BB...YIY/..BB...YYY/.BBBBBBYYY/RRRRRRRRRRR/.KKK..KKK/.KIK..KIK/..K....K"],
  ["Pepparkaksgubbe", "....BBB/...BTTTB/...BWBWB/...BTTTB/....BWB/.BBBBBBBBB/BWTTTWTTTWB/..BBTYTBB/....TTT/...BTYTB/...TT.TT/..BW...WB"],
  ["Julgranskula", "....KKK/....K.K/...YYYYY/...YYYYY/..RRRRRRR/.RWWRRRRRR/RWWRRRRRRRR/RRYYYYYYYRR/RRYRYRYRYRR/.RRRRRRRRR/..RRRRRRR/...RRRRR"],
  ["Leksaksraket", ".....R/....RRR/...RRRRR/...WWIWW/..WWBBBWW/..WWBIBWW/..WWBBBWW/.RRWWIWWRR/RRRWWIWWRRR/..RYYYYYR/....YRY/.....Y"],
  ["Knäck", "....TTTT/...TYYTTT/..TTYTTTTT/.TTTTTTTTTT/RWRWRWRWRWRW/.RWRWRWRWRW/.RWRWRWRWRW/..RWRWRWRW/..RRRRRRRR"],
  ["Snögubbe", "...KKKK/...KBBK/..KKKKKK/...WWWW/..WKWWKW/..WWWTTT/...WWWW/..RRRRRR/..WWWWRR/.WWWKWWRR/.WWWWWWW/..WWKWW/..IIIII"],
  ["Trumma", ".......TTT/.....TT/..TTT/...T/.YYYYYYYYY/RRRRRRRRRRR/RWBRWBRWBRR/RBWBRWBRWBR/RBBWBWBBWRR/RRRRRRRRRRR/.YYYYYYYYY"],
  ["Klubba", "...PPPP/...PWWRRP/..PWRRWWRP/..PWRPPWRP/..PRWPRWRP/...PRWWRP/....PPPP/.....WW/.....WW/.....WW/.....WW"],
  ["Kälke", ".BB...BB/.TTTTTTT/.BB...BB/.TTTTTTT/.BB...BB/.TTTTTTT/.BB...BB...I/.BB...BB..II/IIIIIIIIIII"],
  ["Lucialjus", ".....Y/....YY/....YRY/.....Y/.....K/....WWW/....WIW/....WIW/....WIW/....WIW/..YYYYYYY/.YYYYYYYYY"],
  ["Leksaksbil", "...RRRRR/..RIIKIIR/.RIIIKIIIR/RRRRRRRRRRR/RRYRRRRRRYR/.KKK...KKK/.KIK...KIK/..K.....K"],
  ["Julvante", "...GGGG/...GIIGG/..GGGGGGG/..GWGWGWG/..GGWGWGG.GG/..GGGWGGGGIG/..GGGGGGGGG/...GGGGGGG/....GGGG/....WWWW/....WIIW"],
  ["Pepparkakshus", ".....WW/....WTTW/...WTTTTW/..WTTWWTTW/.WTTTTTTTTW/WWWWWWWWWWWW/.BTYYTTYYTB/.BTYYTTYYTB/.BTTTBBTTTB/.BTTTBKTTTB/.WWWWBBWWWW"],
  ["Gunghäst", ".......BB.B/......BTBTB/......BTKTTB/.....BBTTTTTB/..RRRBBTT.BB/.BTRRRTTT/BBTTTTTTT/B.BB...BB/..BB...BB/T.TT...TT.T/.TTTTTTTTT"],
  ["Julkaramell", "P.......P/PP.YYYY.PP/PRPYYWWYPRP/PWPRWWYYPWP/PRPWWYYWPRP/PP.YYYY.PP/P.......P"],
  ["Pingvin", "....KKKK/...KIIKKK/..KKWWWWKK/..KWKWWKWK/..KWWYYWWK/.KKWWWWWWKK/KKKWWWWWWKKK/..KWWWWWWK/..KKWWWWKK/...KKKKKK/..YYY..YYY"],
  ["Varm choklad", "...I..I/..I....I/...I..I/.WWWWWWWW/.WBBWBWBW/.RRRRRRRRWW/.RRWWRRRR.W/.RRWWRRRRWW/.RRRRRRRR/..RRRRRR/.IIIIIIII"],
  ["Byggklossar", "....GGGG/....GWWG/....GWGG/....GGGG/.YYYYYBBBBB/.YWWYYBIIBB/.YYWYYBBIBB/.YYYYYBBBBB"],
  ["Ren", "B.B.....B.B/BBB.....BBB/..BB...BB/.TTBBBBBTT/..BTBTBTB/...BBBBB/...BKBKB/...BTTTB/....TRT/....RRR"],
  ["Julgran", ".....G/....GGG/...GGWGG/..GGGRGGG/....GGG/...GYGGG/..GGGGWGG/.GGRGGGGGG/...GGGGG/..GWGGGYG/.GGGGRGGGG/GGGGGGGGGGG/....BBB"],
  ["Julklapp", "..RR...RR/.RWWR.RWWR/..RRRRRRR/YYYYRRYYYYY/YWWYRRYYYYY/.GGGRRGGGG/.GIGRRGGGG/.GIGRRGGGG/.GGGRRGGGG/.GGGRRGGGG"],
];

const motifPalette = {
  W: "#fff5dc", I: "#9bd5e0", K: "#233148", B: "#80503d", T: "#dfa16a",
  R: "#eb5262", P: "#ff9db7", G: "#53a580", Y: "#ffca57",
};

function drawHatchMotif(pattern) {
  const image = document.createElement("canvas");
  image.className = "hatch-motif";
  image.width = image.height = 16;
  image.setAttribute("aria-hidden", "true");
  const ctx = image.getContext("2d");
  if (!ctx) return image;
  const rows = pattern.split("/");
  const left = Math.floor((16 - Math.max(...rows.map(row => row.length))) / 2);
  const top = Math.floor((16 - rows.length) / 2);
  rows.forEach((row, y) => Array.from(row).forEach((pixel, x) => {
    if (pixel === ".") return;
    ctx.fillStyle = motifPalette[pixel];
    ctx.fillRect(left + x, top + y, 1, 1);
  }));
  return image;
}
