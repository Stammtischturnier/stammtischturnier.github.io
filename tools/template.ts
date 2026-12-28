import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import ExcelJS from 'exceljs';
import { planRows, sideLabel, type Group, type PlanSide } from './schedule-gen.ts';

/** Zeile im Blatt Teams: A1–A5 in Zeile 2–6, B1–B5 in Zeile 7–11 */
export const teamRow = (group: Group, i: number): number => 2 + (group === 'B' ? 5 : 0) + i;

export const TEAMS: Record<Group, string[]> = {
  A: ['Hausner Hütt’n', 'Lengauer Hütt’n', 'Kematinger Hütt’n', 'Schweea Hütt’n', 'Sillersdorf'],
  B: ['Moosen', 'Schign', 'Abtsdorfer Hütt’n', 'Junge TGN', 'Niedei Keller'],
};

const ROWS = planRows();
/** Spielplan-Zeile einer Runde, z. B. „Halbfinale 1“ → 22 */
export const PLAN_ROW = (round: string): number => 2 + ROWS.findIndex((x) => x.round === round);

export const fx = (formula: string) => ({ formula }) as ExcelJS.CellFormulaValue;
export const CODES = 'Teams!$A$2:$A$11';
export const nameOf = (code: string) => `IFERROR(INDEX(Teams!$B$2:$B$11,MATCH(${code},${CODES},0)),"")`;

// Gruppenspiele stehen im Spielplan in Zeile 2–21
const P = {
  round: 'Spielplan!$D$2:$D$21', codeA: 'Spielplan!$E$2:$E$21', codeB: 'Spielplan!$G$2:$G$21',
  goalsA: 'Spielplan!$I$2:$I$21', goalsB: 'Spielplan!$J$2:$J$21',
};
const DONE = `(${P.goalsA}<>"")*(${P.goalsB}<>"")`;
const INPUT: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };
const solid = (argb: string): ExcelJS.Fill => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
/** Zeilenfarben im Spielplan, dazwischen bleiben die Eingabefelder gelb */
const ROW_FILL: Record<string, ExcelJS.Fill> = {
  'Gruppe A': solid('FFDDEBF7'), 'Gruppe B': solid('FFE2EFDA'), Halbfinale: solid('FFE4DFEC'), Platzierungsspiel: solid('FFEDEDED'), Finale: solid('FFFCE4D6'),
};
const CALC: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDEDED' } };

export function sheet(wb: ExcelJS.Workbook, name: string, columns: [string, number][]): ExcelJS.Worksheet {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = columns.map(([header, width]) => ({ header, width }));
  ws.getRow(1).font = { bold: true };
  return ws;
}

/** [Code-Zelle, Platzhalter-Ausdruck oder null bei festem Team] */
function side(s: PlanSide): [string | ExcelJS.CellFormulaValue, string | null] {
  if ('i' in s) return [sideLabel(s), null];
  if ('place' in s) return [fx(`'Gruppe ${s.group}'!$M$${s.place + 1}`), `'Gruppe ${s.group}'!$N$${s.place + 1}`];
  return [fx(`$${s.result === 'Sieger' ? 'L' : 'M'}$${PLAN_ROW(`Halbfinale ${s.semi}`)}`), `"${sideLabel(s)}"`];
}

/** Ein Buchstabe oder Leerzeichen als Ergebnis würde beide Gruppentabellen zerstören */
const whole = (min: number, max: number): ExcelJS.DataValidation => ({
  type: 'whole', operator: 'between', formulae: [min, max], allowBlank: true,
  showErrorMessage: true, errorStyle: 'stop', error: `Nur eine ganze Zahl von ${min} bis ${max} eintragen.`,
});

function planSheet(wb: ExcelJS.Workbook) {
  const plan = sheet(wb, 'Spielplan', [
    ['Nr.', 5], ['Phase', 16], ['Zeit', 7], ['Runde', 18], ['Code A', 8], ['Team A', 26], ['Code B', 8], ['Team B', 26],
    ['Tore A', 7], ['Tore B', 7], ['Sieger', 26], ['Sieger-Code', 11], ['Verlierer-Code', 13],
  ]);
  for (const [k, x] of ROWS.entries()) {
    const r = k + 2;
    const team = (codeCol: string, label: string | null) =>
      fx(label === null ? nameOf(`${codeCol}${r}`) : `IF(${codeCol}${r}="",${label},${nameOf(`${codeCol}${r}`)})`);
    const [codeA, labelA] = side(x.home);
    const [codeB, labelB] = side(x.away);
    const open = `OR(I${r}="",J${r}="")`;
    const row = plan.addRow([
      x.nr, x.phase,
      // Bis zum Beginn von Spiel 21 gilt Spieldauer + Pause, danach die Werte der Finalrunde
      fx(`TEXT(TIMEVALUE(Einstellungen!$B$4)+(MIN(A${r}-1,20)*(VALUE(Einstellungen!$B$5)+VALUE(Einstellungen!$B$6))+MAX(A${r}-21,0)*(VALUE(Einstellungen!$B$7)+VALUE(Einstellungen!$B$8)))/1440,"hh:mm")`),
      x.round, codeA, team('E', labelA), codeB, team('G', labelB), null, null,
      fx(`IF(${open},"",IF(I${r}>J${r},F${r},IF(J${r}>I${r},H${r},"Unentschieden")))`),
      fx(`IF(${open},"",IF(I${r}>J${r},E${r},IF(J${r}>I${r},G${r},"")))`),
      fx(`IF(${open},"",IF(I${r}>J${r},G${r},IF(J${r}>I${r},E${r},"")))`),
    ]);
    for (let c = 1; c <= 13; c++) row.getCell(c).fill = ROW_FILL[x.phase === 'Gruppenphase' ? x.round : x.phase];
    row.getCell(9).fill = INPUT;
    row.getCell(10).fill = INPUT;
    for (const c of [9, 10]) row.getCell(c).dataValidation = whole(0, 99);
  }
  plan.getColumn(12).hidden = true;
  plan.getColumn(13).hidden = true;
}

const CALC_COLS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'AA',
];

function groupSheet(wb: ExcelJS.Workbook, g: Group) {
  const ws = sheet(wb, `Gruppe ${g}`, [
    ['Platz', 6], ['Code', 6], ['Team', 24], ['Sp', 5], ['S', 5], ['U', 5], ['N', 5], ['Tore', 6], ['Gegentore', 10],
    ['Diff', 6], ['Pkt', 6], ['Hinweis', 16], ['KO-Code', 9], ['Platzhalter', 26],
  ]);
  // Rechenhilfe: eine Zeile pro Team X1–X5 in Zeile 10–14
  const first = 10;
  const codes = [1, 2, 3, 4, 5].map((n) => `${g}${n}`);
  const all = (c: string) => `$${c}$${first}:$${c}$${first + 4}`;
  ws.getCell('A8').value = 'Rechenhilfe – nicht bearbeiten';
  ws.getCell('A8').font = { bold: true };
  ws.getRow(9).values = [
    'Code', 'Team', 'Sp', 'S', 'U', 'N', 'Tore', 'Gegentore', 'Diff', 'Pkt',
    ...codes.map((c) => `Mini-Pkt ${c}`), ...codes.map((c) => `Mini-Diff ${c}`),
    'Mini-Pkt', 'Mini-Diff', 'Los', 'Schlüssel', 'Rang', 'Los offen', 'Anzeigeplatz',
  ];
  for (const [k, code] of codes.entries()) {
    const r = first + k;
    const me = `$A${r}`;
    const home = `(${P.codeA}=${me})`;
    const away = `(${P.codeB}=${me})`;
    // Mini-Tabelle: nur Spiele gegen Teams mit gleichen Punkten und gleicher Tordifferenz zählen
    const vs = (j: number, pts: boolean) => {
      const opp = `$A$${first + j}`;
      const tie = `($J$${first + j}=$J${r})*($I$${first + j}=$I${r})`;
      const v = pts
        ? `SUMPRODUCT(${home}*(${P.codeB}=${opp})*${DONE}*(3*(${P.goalsA}>${P.goalsB})+(${P.goalsA}=${P.goalsB})))` +
          `+SUMPRODUCT(${away}*(${P.codeA}=${opp})*${DONE}*(3*(${P.goalsB}>${P.goalsA})+(${P.goalsA}=${P.goalsB})))`
        : `SUMPRODUCT(${home}*(${P.codeB}=${opp})*${DONE}*(${P.goalsA}-${P.goalsB}))+SUMPRODUCT(${away}*(${P.codeA}=${opp})*${DONE}*(${P.goalsB}-${P.goalsA}))`;
      return fx(`(${v})*${tie}`);
    };
    const lot = `INDEX(Teams!$D$2:$D$11,MATCH(${me},${CODES},0))`;
    ws.getRow(r).values = [
      code,
      fx(nameOf(me)),
      fx(`SUMPRODUCT((${home}+${away})*${DONE})`),
      fx(`SUMPRODUCT(${home}*${DONE}*(${P.goalsA}>${P.goalsB}))+SUMPRODUCT(${away}*${DONE}*(${P.goalsB}>${P.goalsA}))`),
      fx(`SUMPRODUCT((${home}+${away})*${DONE}*(${P.goalsA}=${P.goalsB}))`),
      fx(`C${r}-D${r}-E${r}`),
      fx(`SUMPRODUCT(${home}*${DONE}*${P.goalsA})+SUMPRODUCT(${away}*${DONE}*${P.goalsB})`),
      fx(`SUMPRODUCT(${home}*${DONE}*${P.goalsB})+SUMPRODUCT(${away}*${DONE}*${P.goalsA})`),
      fx(`G${r}-H${r}`),
      fx(`3*D${r}+E${r}`),
      ...[0, 1, 2, 3, 4].map((j) => vs(j, true)),
      ...[0, 1, 2, 3, 4].map((j) => vs(j, false)),
      fx(`SUM(K${r}:O${r})`),
      fx(`SUM(P${r}:T${r})`),
      fx(`IF(${lot}="","",${lot})`),
      // Punkte, Diff, Mini-Pkt, Mini-Diff, Tore als eine Zahl (< 15 Stellen, also exakt)
      fx(`J${r}*10^11+(I${r}+500)*10^8+U${r}*10^6+(V${r}+500)*10^3+G${r}`),
      // Los: Zahl < Text, ein leeres Los ("") zählt daher als schlechtester
      fx(`1+SUMPRODUCT(--(${all('X')}>X${r}))+SUMPRODUCT((${all('X')}=X${r})*(${all('W')}<W${r}))`),
      fx(`IF(SUMPRODUCT((${all('X')}=X${r})*(${all('A')}<>A${r})*(((${all('W')}="")+(W${r}="")+(${all('W')}=W${r}))>0))>0,1,0)`),
      fx(`Y${r}+SUMPRODUCT((${all('Y')}=Y${r})*(${all('A')}<A${r}))`),
    ];
    for (const c of CALC_COLS) ws.getCell(`${c}${r}`).fill = CALC;
  }
  ws.getCell('A16').value = 'Gruppe komplett';
  ws.getCell('B16').value = fx(`IF(SUMPRODUCT((${P.round}="Gruppe ${g}")*${DONE})=10,1,0)`);

  // Anzeige: Platz p holt die Zeile mit Anzeigeplatz p
  for (let p = 1; p <= 5; p++) {
    const row = p + 1;
    const at = (c: string) => fx(`INDEX(${all(c)},MATCH($A${row},${all('AA')},0))`);
    ws.getRow(row).values = [
      p, at('A'), at('B'), at('C'), at('D'), at('E'), at('F'), at('G'), at('H'), at('I'), at('J'),
      fx(`IF(AND($B$16=1,INDEX(${all('Z')},MATCH($A${row},${all('AA')},0))=1),"Los ausstehend","")`),
      fx(`IF(AND($B$16=1,L${row}=""),B${row},"")`),
      fx(`A${row}&". Gr. ${g}"&IF(L${row}<>""," (Los ausstehend)","")`),
    ];
  }
}

/** [Runde, Spalte Teamname, Startzeile] – Spalte daneben zeigt die Tore */
const TREE: [round: string, col: 'B' | 'E', row: number][] = [
  ['Halbfinale 1', 'B', 3], ['Halbfinale 2', 'B', 7], ['Finale', 'E', 4], ['Spiel um Platz 3', 'E', 8],
  ['Spiel um Platz 5', 'B', 13], ['Spiel um Platz 7', 'B', 17], ['Spiel um Platz 9', 'B', 21],
];

function treeSheet(wb: ExcelJS.Workbook) {
  const ws = wb.addWorksheet('Turnierbaum');
  ws.columns = [3, 26, 6, 3, 26, 6].map((width) => ({ width }));
  ws.getCell('A1').value = 'Turnierbaum – füllt sich automatisch aus dem Spielplan';
  ws.getCell('B12').value = 'Platzierungsspiele';
  for (const c of ['A1', 'B12']) ws.getCell(c).font = { bold: true };
  for (const [round, col, row] of TREE) {
    const r = PLAN_ROW(round);
    const goals = col === 'B' ? 'C' : 'F';
    ws.getCell(`${col}${row}`).value = round;
    ws.getCell(`${col}${row}`).font = { bold: true };
    ws.getCell(`${col}${row + 1}`).value = fx(`Spielplan!F${r}`);
    ws.getCell(`${goals}${row + 1}`).value = fx(`IF(Spielplan!I${r}="","",Spielplan!I${r})`);
    ws.getCell(`${col}${row + 2}`).value = fx(`Spielplan!H${r}`);
    ws.getCell(`${goals}${row + 2}`).value = fx(`IF(Spielplan!J${r}="","",Spielplan!J${r})`);
  }
}

/** Spiel → Platz des Siegers (Verlierer = Platz + 1) */
const PLACES: [round: string, place: number][] = [
  ['Finale', 1], ['Spiel um Platz 3', 3], ['Spiel um Platz 5', 5], ['Spiel um Platz 7', 7], ['Spiel um Platz 9', 9],
];

function rankingSheet(wb: ExcelJS.Workbook) {
  const ws = sheet(wb, 'Endplatzierung', [['Platz', 6], ['Team', 26], ['Gruppe', 8], ['Herkunft', 28]]);
  for (const [round, place] of PLACES)
    for (const [k, who, col] of [[0, 'Sieger', 'L'], [1, 'Verlierer', 'M']] as const) {
      const code = `Spielplan!$${col}$${PLAN_ROW(round)}`;
      ws.getRow(place + k + 1).values = [
        place + k, fx(nameOf(code)), fx(`IFERROR(INDEX(Teams!$C$2:$C$11,MATCH(${code},${CODES},0)),"")`), `${who} ${round}`,
      ];
    }
}

/** Kurzanleitung im Blatt Einstellungen; Spalte A darf keinen Einstellungsnamen wiederholen */
const GUIDE: [topic: string, text: string][] = [
  ['Ergebnis eintragen', 'Blatt „Spielplan“, gelbe Felder „Tore A“ und „Tore B“, eine Zahl pro Feld. Am besten direkt nach dem Abpfiff, denn erst dann springt die Webseite zum nächsten Spiel (spätestens nach etwa 2 Minuten).'],
  ['Vertippt?', 'Einfach die richtige Zahl drüberschreiben. Tabellen, Paarungen und Webseite rechnen sich neu. Gruppenergebnisse nur vor dem ersten Halbfinale korrigieren, sonst können sich die Teams in schon gespielten Finalspielen ändern.'],
  ['Neunmeterschießen', 'Nur in der Finalrunde: einfach das Endergebnis samt Neunmetern bei „Tore A“ und „Tore B“ eintragen, z. B. 2:2 und 3:1 im Neunmeterschießen = 5 und 3. Ein Unentschieden darf in der Finalrunde nicht stehen bleiben.'],
  ['Punktgleichheit', 'Rechnet die Tabelle selbst: erst Tordifferenz, dann direkter Vergleich, dann mehr Tore.'],
  ['Los', 'Nur nötig, wenn nach allen Gruppenspielen im Blatt „Gruppe A“ oder „Gruppe B“ der Hinweis „Los ausstehend“ steht. Dann sind Teams in allem gleich. Von Hand losen und im Blatt „Teams“ in der Spalte „Los“ eintragen: 1 für den Gewinner, 2 für den Verlierer (bei drei Teams 1, 2, 3). Die kleinere Zahl steht weiter oben, danach füllen sich die Finalspiele aus. Bei allen anderen Teams bleibt das Feld leer.'],
  ['Farben im Spielplan', 'Gelb = hier eintragen. Blau = Gruppe A, Grün = Gruppe B, Lila = Halbfinale, Grau = Platzierungsspiele, Orange = Finale.'],
  ['Nicht ändern', 'Alles andere sind Formeln. Kommt beim Tippen eine Warnung, bitte abbrechen. Zeiten und Pausen am Turniertag nicht mehr ändern, das verschiebt den ganzen Spielplan. Dafür gibt es „Verzug (Min.)“.'],
];

export function buildWorkbook(): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  // Zellen haben keine gespeicherten Ergebnisse – Excel muss beim Öffnen selbst rechnen
  wb.calcProperties.fullCalcOnLoad = true;

  const settings = sheet(wb, 'Einstellungen', [['Feld', 30], ['Wert', 34], ['Erklärung', 68]]);
  settings.addRows([
    ['Turniername', '45. Saaldorfer Stammtischturnier', 'Steht als Titel auf der Webseite.'],
    ['Datum', '02.01.2027', 'Format TT.MM.JJJJ. Danach richtet sich der Countdown.'],
    ['Startzeit', '10:00', 'Format HH:MM. Anpfiff von Spiel 1, alle Zeiten im Spielplan rechnen sich daraus.'],
    ['Spieldauer Gruppenphase (Min.)', '14', 'Beide Hälften zusammen: 14 = 2 × 7 Minuten. Gilt für Spiel 1 bis 20.'],
    ['Pause Gruppenphase (Min.)', '3', 'Pause nach jedem Gruppenspiel. 0 = keine Pause, nicht leer lassen.'],
    ['Spieldauer Finalrunde (Min.)', '16', 'Beide Hälften zusammen: 16 = 2 × 8 Minuten. Gilt ab dem Halbfinale.'],
    ['Pause Finalrunde (Min.)', '4', 'Pause nach jedem Spiel ab dem Halbfinale. 0 = keine Pause, nicht leer lassen.'],
    ['Verzug (Min.)', null, 'Normalerweise leer. 15 = etwa 15 Minuten später, -10 = etwa 10 Minuten früher. Nur die Zahl eintragen. Gilt für alle offenen Spiele, danach wieder löschen.'],
  ]);
  // gviz wählt pro Spalte einen Datentyp und leert Zellen anderer Typen – daher alles als Text
  settings.getColumn(2).eachCell({ includeEmpty: true }, (c) => (c.numFmt = '@'));

  settings.getCell('A14').value = 'So funktioniert die Tabelle';
  settings.getCell('A14').font = { bold: true, size: 13 };
  for (const [k, [topic, text]] of GUIDE.entries()) {
    const r = 15 + k;
    settings.getCell(`A${r}`).value = topic;
    settings.getCell(`A${r}`).font = { bold: true };
    settings.getCell(`B${r}`).value = text;
    settings.mergeCells(`B${r}:C${r}`);
    // Excel passt die Höhe verbundener Zellen nicht selbst an
    settings.getRow(r).height = 15 * Math.ceil(text.length / 95);
  }
  settings.eachRow((row) => row.eachCell((c) => (c.alignment = { vertical: 'top', wrapText: c.address !== 'A14' })));

  const teams = sheet(wb, 'Teams', [['Code', 6], ['Team', 24], ['Gruppe', 8], ['Los', 6]]);
  for (const g of ['A', 'B'] as const)
    for (let i = 1; i <= 5; i++) {
      const row = teams.addRow([`${g}${i}`, TEAMS[g][i - 1], g, null]);
      row.getCell(2).fill = INPUT;
      row.getCell(4).fill = INPUT;
      row.getCell(4).dataValidation = whole(1, 5);
    }

  planSheet(wb);
  groupSheet(wb, 'A');
  groupSheet(wb, 'B');
  treeSheet(wb);
  rankingSheet(wb);

  return wb;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('vorlage', { recursive: true });
  await buildWorkbook().xlsx.writeFile('vorlage/stammtisch-turnier.xlsx');
  console.log('vorlage/stammtisch-turnier.xlsx geschrieben');
}
