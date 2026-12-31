'use strict';
/* HET LIED. Als de mp3 niet geladen kan worden, speelt een tijdelijke beat uit code (128 BPM) met dezelfde opbouw. */
const LIED='assets/zet-alles-aan.mp3';
const BPM=128;
// Begin van elk deel in seconden, passend bij de getikte regels hieronder.
const DELEN={intro:0,vers1:47.5,vers2:62.6,pre1:77,refrein1:86.9,kreet1:104.9,solo1:116.4,vers3:129.5,pre2:143.8,refrein2:152.95,brug:170,aftellen:197.9,drop:201.4,slot:207.35,outro:226.1};
// Begin van elke regel in seconden, meegetikt door de maker (?tik achter het adres opent de tikmodus).
const REGELS=[2.1, 27.46, 47.64, 51.52, 55.17, 58.59, 62.69, 66.31, 69.81, 73.38, 77.06, 80.65, 86.96, 90.5, 94.12, 97.37, 104.96, 106.87, 112.92, 129.59, 132.79, 136.17, 139.57, 143.87, 147.15, 153.02, 156.33, 159.6, 163.53, 174.05, 180.41, 187.24, 190.9, 197.95, 198.83, 199.7, 200.57, 207.4, 210.7, 214.16, 217.5, 226.2, 229.31, 231.74, 249.78];
// Solo's binnen een deel: [begin, eind, robot]. De automatische regie, het volglicht en de schermen volgen die robot.
const SOLOS=[[30,35,'aali']];
// who: A = AAdje, S = sAArah, B = samen, P = publiek
const SONG=[
 {id:'intro',bars:8,power:.05,energy:.45,bands:'twinkle',cut:2,shots:['flyin','stand','crowdlow','arc'],lines:[[4,'P','Helmond! Zijn jullie er klaar voor?'],[6,'P','Hey! Hey! Hey!']]},
 {id:'vers1',bars:8,power:.1,energy:.5,bands:'stage',cut:1,shots:['close:aadje','arc','runway','close:aadrie','crowdlow','close:aadje','stand','close:kaarel'],lines:[[0,'A','Je schroeft iets los, want je wil weten hoe het werkt'],[2,'A','Je bouwt een wereld en je hebt de tijd niet opgemerkt'],[4,'A','Een kabel, een idee, een scherm dat tot leven komt'],[6,'A','Je voelt dat er iets groots begint, je hart dat bonkt']]},
 {id:'vers2',bars:8,power:.15,energy:.55,bands:'stage',cut:1,shots:['close:saarah','stand','close:chaang','crane','arc','close:saarah','back','close:saartje'],lines:[[0,'S','Jij tekent, jij ontwerpt, jij geeft de dingen kleur'],[2,'S','Een schets wordt echt, een vorm, een beeld, een open deur'],[4,'S','De één die denkt in code en de ander denkt in lijn'],[6,'S','Maar samen kan het morgen al werkelijkheid zijn']]},
 {id:'pre1',bars:4,power:.2,energy:.7,bands:'rings',cut:2,shots:['duo','crowdlow'],lines:[[0,'B','Dus twijfel je nog? Kom binnen, kijk mee'],[2,'B','De toekomst begint hier, met jouw idee']]},
 {id:'refrein1',bars:8,power:.5,energy:.95,bands:'rings',cut:1,shots:['wide','duo','back','drone','close:haarald','crowdlow','arc','top'],lines:[[0,'B','Zet alles AAn! Alle lichten AAn!'],[2,'B','Kom naar Ter AA, hier mag je voluit gaan!'],[4,'B','ICT en design, zij aan zij'],[6,'B','Future in the making, en die toekomst ben jij!']]},
 {id:'kreet1',bars:4,power:.4,energy:.9,bands:'letter',cut:1,shots:['top','back','crowdlow','drone'],lines:[[0,'P','Geef me een A! (A!)'],[1,'P','Nog een A! (A!)'],[2,'P','Waar moet je zijn? (Ter AA!)']]},
 {id:'solo1',bars:4,power:.35,energy:.85,bands:'wave',cut:1,shots:['close:aali','close:aadrie','solo','drone'],lines:[]},
 {id:'vers3',bars:8,power:.25,energy:.65,bands:'stage',cut:1,shots:['close:aadje','crowdlow','close:kaarel','duo','close:haarald','close:aadje','close:paablo','drone'],lines:[[0,'A','Het netwerk ligt plat? Wij krijgen het weer aan'],[2,'A','Een hacker aan de deur? Die laten wij daar staan'],[4,'A','Van games tot de cloud, van support tot een app'],[6,'A','Je leert het door te doen, en je groeit stap voor stap']]},
 {id:'pre2',bars:4,power:.3,energy:.75,bands:'rings',cut:2,shots:['close:saarah','crane'],lines:[[0,'S','Een robot, artificiële intelligentie, een app die het doet'],[2,'S','En gaat het een keer mis? Dan leer je het goed']]},
 {id:'refrein2',bars:8,power:.75,energy:1,bands:'wave',cut:1,shots:['drone','duo','crowdlow','close:aadrie','back','wide','close:saartje','stand'],lines:[[0,'B','Zet alles AAn! Alle lichten AAn!'],[2,'B','Kom naar Ter AA, hier mag je voluit gaan!'],[4,'B','ICT en design, zij aan zij'],[6,'B','Future in the making, en die toekomst ben jij!']]},
 {id:'brug',bars:8,power:0,energy:.12,bands:'phones',cut:2,shots:['close:saarah','wide','sea','close:saarah'],lines:[[0,'S','Misschien weet je nog niet wie je worden wil'],[2,'S','Dat geeft niet, kom maar binnen, sta even stil'],[4,'S','Eén lampje in het donker, dan tien, dan een zee'],[6,'S','Je hoeft het niet alleen te doen, wij denken met je mee']]},
 {id:'aftellen',bars:2,power:0,energy:.7,bands:'count',cut:2,shots:['countdown'],lines:[[0,'P','Vier!'],[.5,'P','Drie!'],[1,'P','Twee!'],[1.5,'P','Eén!']]},
 {id:'drop',bars:3,power:.3,energy:.95,bands:'rings',cut:1,shots:['back','close:haarald','crowdlow'],lines:[]},
 {id:'slot',bars:8,power:1,energy:1,bands:'wave',cut:1,shots:['wide','drone','duo','back','top','crowdlow','close:aarno','outside'],lines:[[0,'B','Zet alles AAn! Alle lichten AAn!'],[2,'B','Kom naar Ter AA, hier mag je voluit gaan!'],[4,'B','ICT en design, zij aan zij'],[6,'B','Future in the making, en die toekomst ben jij!']]},
 {id:'outro',bars:8,power:1,energy:.8,bands:'letter',cut:1,shots:['top','duo','back','outside','crowdlow','wide','flyout','flyout'],lines:[[0,'P','Geef me een A! (A!)'],[1,'P','Nog een A! (A!)'],[2,'P','Waar moet je zijn? (Ter AA!)'],[4,'B','Alles AAn!']]}
];
let bar=0;for(const s of SONG){s.start=bar;bar+=s.bars}
const BARS=bar;
