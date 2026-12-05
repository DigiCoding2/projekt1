/*
 * BEISPIEL-FÄCHER (optional)
 * --------------------------
 * Die Seite startet leer – Fächer, Themen und Karten legst du direkt auf der Seite an
 * oder importierst sie als CSV/Excel/JSON.
 * Diese Datei liefert nur die Vorlage für den Button „Beispiel-Fächer laden“.
 * Wer keine Beispiele möchte, kann TEMPLATE_SUBJECTS einfach leer lassen: const TEMPLATE_SUBJECTS = [];
 *
 * Aufbau:
 *   Fach  -> topics (Themen)  -> cards (Karteikarten)
 *   Karte -> { id, front: "Frage / Begriff", back: "Antwort / Erklärung" }
 *
 * Wichtig: Jede id muss eindeutig sein (der Lernfortschritt wird darüber gespeichert).
 * Das Quiz wird automatisch aus den Karten erzeugt
 * (richtige Antwort + falsche Antworten aus anderen Karten desselben Themas).
 * Tipp: Antworten innerhalb eines Themas ähnlich lang formulieren,
 * damit die richtige Antwort im Quiz nicht sofort auffällt.
 *
 * Farben: "green", "pink", "purple"
 */

const TEMPLATE_SUBJECTS = [
  /* ==========================================================
   * BUSINESSPLANUNG (Lila)
   * ========================================================== */
  {
    id: 'businessplanung',
    name: 'Businessplanung',
    color: 'purple',
    icon: '📊',
    description: 'Geschäftsmodelle, Markt- & Wettbewerbsanalyse, Finanzplanung',
    topics: [
      {
        id: 'bp-grundlagen',
        title: 'Grundlagen des Businessplans',
        cards: [
          { id: 'bp-1-1', front: 'Was ist ein Businessplan?',
            back: 'Ein schriftliches Konzept, das Geschäftsidee, Ziele, Strategie, Markt, Organisation und Finanzen eines Vorhabens strukturiert darstellt.' },
          { id: 'bp-1-2', front: 'Welche zwei Hauptfunktionen erfüllt ein Businessplan?',
            back: 'Intern dient er als Planungs- und Steuerungsinstrument, extern als Grundlage, um Kapitalgeber und Partner zu überzeugen.' },
          { id: 'bp-1-3', front: 'Was ist die Executive Summary?',
            back: 'Die Zusammenfassung der wichtigsten Punkte des Businessplans auf 1–2 Seiten; sie steht am Anfang, wird aber zuletzt geschrieben.' },
          { id: 'bp-1-4', front: 'Nenne typische Kapitel eines Businessplans.',
            back: 'Executive Summary, Geschäftsidee, Gründerteam, Markt & Wettbewerb, Marketing & Vertrieb, Organisation, Chancen & Risiken, Finanzplan.' },
          { id: 'bp-1-5', front: 'Warum ist das Gründerteam ein zentrales Kapitel?',
            back: 'Investoren bewerten vor allem, ob das Team die nötigen fachlichen, kaufmännischen und persönlichen Kompetenzen zur Umsetzung hat.' },
          { id: 'bp-1-6', front: 'Was gehört in das Kapitel „Chancen und Risiken“?',
            back: 'Eine ehrliche Bewertung möglicher Entwicklungen samt Gegenmaßnahmen, oft mit Best-, Worst- und Realistic-Case-Szenario.' }
        ]
      },
      {
        id: 'bp-geschaeftsmodell',
        title: 'Geschäftsmodell & Business Model Canvas',
        cards: [
          { id: 'bp-2-1', front: 'Was beschreibt ein Geschäftsmodell?',
            back: 'Wie ein Unternehmen Wert für Kunden schafft, diesen Wert liefert und damit selbst Einnahmen erzielt.' },
          { id: 'bp-2-2', front: 'Wer hat das Business Model Canvas entwickelt und wie viele Bausteine hat es?',
            back: 'Alexander Osterwalder und Yves Pigneur; es besteht aus 9 Bausteinen.' },
          { id: 'bp-2-3', front: 'Nenne die 9 Bausteine des Business Model Canvas.',
            back: 'Kundensegmente, Wertangebot, Kanäle, Kundenbeziehungen, Einnahmequellen, Schlüsselressourcen, Schlüsselaktivitäten, Schlüsselpartner, Kostenstruktur.' },
          { id: 'bp-2-4', front: 'Was ist das Wertangebot (Value Proposition)?',
            back: 'Das Bündel an Produkten und Leistungen, das für ein bestimmtes Kundensegment ein Problem löst oder ein Bedürfnis erfüllt.' },
          { id: 'bp-2-5', front: 'Was ist ein Minimum Viable Product (MVP)?',
            back: 'Die einfachste Produktversion, mit der sich zentrale Annahmen mit echten Kunden bei minimalem Aufwand testen lassen.' },
          { id: 'bp-2-6', front: 'Was ist ein USP (Unique Selling Proposition)?',
            back: 'Das Alleinstellungsmerkmal, das ein Angebot aus Kundensicht klar und dauerhaft von der Konkurrenz abhebt.' }
        ]
      },
      {
        id: 'bp-markt',
        title: 'Markt- & Wettbewerbsanalyse',
        cards: [
          { id: 'bp-3-1', front: 'Wofür stehen TAM, SAM und SOM?',
            back: 'Total, Serviceable und Serviceable Obtainable Market: Gesamtmarkt, erreichbarer Teilmarkt und realistisch gewinnbarer Marktanteil.' },
          { id: 'bp-3-2', front: 'Was ist eine SWOT-Analyse?',
            back: 'Gegenüberstellung interner Stärken und Schwächen mit externen Chancen und Risiken zur Ableitung von Strategien.' },
          { id: 'bp-3-3', front: 'Nenne die Five Forces nach Porter.',
            back: 'Rivalität unter Wettbewerbern, Bedrohung durch neue Anbieter, Bedrohung durch Ersatzprodukte, Verhandlungsmacht von Lieferanten und Kunden.' },
          { id: 'bp-3-4', front: 'Was untersucht eine PESTEL-Analyse?',
            back: 'Politische, ökonomische, soziale, technologische, ökologische (Environmental) und rechtliche (Legal) Umweltfaktoren.' },
          { id: 'bp-3-5', front: 'Was ist der Unterschied zwischen Primär- und Sekundärforschung?',
            back: 'Primärforschung erhebt neue Daten selbst (z. B. Umfragen), Sekundärforschung nutzt vorhandene Daten (z. B. Statistiken, Studien).' },
          { id: 'bp-3-6', front: 'Was ist eine Persona?',
            back: 'Ein fiktiver, aber datenbasierter Steckbrief eines typischen Kunden mit Zielen, Problemen und Verhalten.' }
        ]
      },
      {
        id: 'bp-marketing',
        title: 'Marketing & Vertrieb',
        cards: [
          { id: 'bp-4-1', front: 'Was sind die 4 P des Marketing-Mix?',
            back: 'Product (Produkt), Price (Preis), Place (Distribution) und Promotion (Kommunikation).' },
          { id: 'bp-4-2', front: 'Was versteht man unter Marktsegmentierung?',
            back: 'Die Aufteilung eines Gesamtmarkts in Kundengruppen mit ähnlichen Merkmalen und Bedürfnissen, die gezielt angesprochen werden.' },
          { id: 'bp-4-3', front: 'Was ist eine Customer Journey?',
            back: 'Der gesamte Weg eines Kunden über alle Kontaktpunkte – vom ersten Kontakt mit der Marke bis nach dem Kauf.' },
          { id: 'bp-4-4', front: 'Was ist der Unterschied zwischen B2B und B2C?',
            back: 'B2B bezeichnet Geschäfte zwischen Unternehmen, B2C Geschäfte zwischen Unternehmen und Endverbrauchern.' },
          { id: 'bp-4-5', front: 'Nenne drei Methoden der Preisfindung.',
            back: 'Kostenorientiert (Kosten plus Aufschlag), nachfrageorientiert (Zahlungsbereitschaft) und wettbewerbsorientiert (Konkurrenzpreise).' },
          { id: 'bp-4-6', front: 'Was bedeuten CAC und CLV?',
            back: 'Customer Acquisition Cost sind die Kosten pro Neukunde, Customer Lifetime Value ist der Gesamtwert eines Kunden über die Beziehung.' }
        ]
      },
      {
        id: 'bp-finanzen',
        title: 'Finanzplanung & Finanzierung',
        cards: [
          { id: 'bp-5-1', front: 'Aus welchen Teilplänen besteht ein typischer Finanzplan?',
            back: 'Kapitalbedarfsplan, Rentabilitätsplan (Ertragsvorschau), Liquiditätsplan und Finanzierungsplan.' },
          { id: 'bp-5-2', front: 'Was ist der Break-even-Point?',
            back: 'Die Absatzmenge bzw. der Umsatz, bei dem Erlöse und Gesamtkosten gleich sind – ab hier wird Gewinn erzielt.' },
          { id: 'bp-5-3', front: 'Wie berechnet man den Deckungsbeitrag pro Stück?',
            back: 'Verkaufspreis minus variable Stückkosten; der Rest trägt zur Deckung der Fixkosten bei.' },
          { id: 'bp-5-4', front: 'Wozu dient der Liquiditätsplan?',
            back: 'Er stellt Ein- und Auszahlungen zeitlich gegenüber und zeigt, ob das Unternehmen jederzeit zahlungsfähig bleibt.' },
          { id: 'bp-5-5', front: 'Was ist der Unterschied zwischen Eigen- und Fremdkapital?',
            back: 'Eigenkapital stammt von Eigentümern und haftet, Fremdkapital ist geliehen (z. B. Kredit) und muss mit Zinsen zurückgezahlt werden.' },
          { id: 'bp-5-6', front: 'Was unterscheidet Business Angels von Venture Capital?',
            back: 'Business Angels sind Privatpersonen mit Kapital und Know-how in frühen Phasen; VC-Gesellschaften investieren Fondsgelder in Wachstumsphasen.' }
        ]
      }
    ]
  },

  /* ==========================================================
   * TRENDS & MEGATRENDS (Pink)
   * ========================================================== */
  {
    id: 'trends',
    name: 'Trends & Megatrends',
    color: 'pink',
    icon: '🚀',
    description: 'Trendforschung, Megatrends und ihre Auswirkungen',
    topics: [
      {
        id: 'tr-grundlagen',
        title: 'Grundlagen der Trendforschung',
        cards: [
          { id: 'tr-1-1', front: 'Was ist ein Trend?',
            back: 'Eine beobachtbare Veränderungsbewegung in Gesellschaft, Wirtschaft oder Technik, die eine bestimmte Richtung und Dauer hat.' },
          { id: 'tr-1-2', front: 'Was ist ein Megatrend?',
            back: 'Ein langfristiger Veränderungsprozess, der über mehrere Jahrzehnte global wirkt und alle Lebensbereiche beeinflusst.' },
          { id: 'tr-1-3', front: 'Wer prägte den Begriff „Megatrends“?',
            back: 'Der US-Zukunftsforscher John Naisbitt mit seinem Buch „Megatrends“ aus dem Jahr 1982.' },
          { id: 'tr-1-4', front: 'Was unterscheidet einen Trend von einer Mode bzw. einem Hype?',
            back: 'Moden und Hypes sind kurzlebig und oberflächlich, Trends wirken länger und verändern Werte und Verhalten nachhaltig.' },
          { id: 'tr-1-5', front: 'Nenne vier Merkmale eines Megatrends.',
            back: 'Lange Dauer (Jahrzehnte), Ubiquität (alle Lebensbereiche), Globalität (weltweit) und Komplexität (vielschichtige Wechselwirkungen).' },
          { id: 'tr-1-6', front: 'Was sind Kondratieff-Zyklen?',
            back: 'Lange Konjunkturwellen von etwa 40–60 Jahren, die jeweils durch eine Basisinnovation wie Dampfmaschine oder IT ausgelöst werden.' }
        ]
      },
      {
        id: 'tr-methoden',
        title: 'Methoden der Zukunftsforschung',
        cards: [
          { id: 'tr-2-1', front: 'Was ist die Szenariotechnik?',
            back: 'Eine Methode, die mehrere plausible Zukunftsbilder entwickelt, um Unsicherheiten und Handlungsoptionen sichtbar zu machen.' },
          { id: 'tr-2-2', front: 'Was zeigt der Szenariotrichter?',
            back: 'Je weiter man in die Zukunft blickt, desto größer wird der Raum möglicher Entwicklungen zwischen Best und Worst Case.' },
          { id: 'tr-2-3', front: 'Wie funktioniert die Delphi-Methode?',
            back: 'Experten werden in mehreren Runden anonym befragt und erhalten dazwischen die Gruppenergebnisse als Rückmeldung.' },
          { id: 'tr-2-4', front: 'Was ist ein Trendradar?',
            back: 'Eine Visualisierung, die Trends nach Themenfeldern, Relevanz und zeitlicher Nähe ordnet, um Prioritäten zu setzen.' },
          { id: 'tr-2-5', front: 'Was sind „schwache Signale“ (Weak Signals)?',
            back: 'Frühe, unscharfe Hinweise auf mögliche Veränderungen, die noch kaum beachtet werden; das Konzept geht auf Igor Ansoff zurück.' },
          { id: 'tr-2-6', front: 'Was ist eine Wild Card bzw. ein „Schwarzer Schwan“?',
            back: 'Ein sehr unwahrscheinliches, schwer vorhersehbares Ereignis mit enormen Auswirkungen, z. B. eine Pandemie.' }
        ]
      },
      {
        id: 'tr-megatrends-1',
        title: 'Megatrends I: Technik & Welt',
        cards: [
          { id: 'tr-3-1', front: 'Was beschreibt der Megatrend Konnektivität?',
            back: 'Die weltweite digitale Vernetzung von Menschen, Geräten und Organisationen, die Kommunikation und Geschäftsmodelle verändert.' },
          { id: 'tr-3-2', front: 'Was beschreibt der Megatrend Globalisierung?',
            back: 'Die zunehmende weltweite Verflechtung von Handel, Kapital, Wissen und Kulturen über Ländergrenzen hinweg.' },
          { id: 'tr-3-3', front: 'Was beschreibt der Megatrend Urbanisierung?',
            back: 'Das Wachstum der Städte: Ein immer größerer Teil der Weltbevölkerung lebt in urbanen Räumen.' },
          { id: 'tr-3-4', front: 'Was beschreibt der Megatrend Neo-Ökologie?',
            back: 'Nachhaltigkeit wird vom Nischenthema zum gesellschaftlichen und wirtschaftlichen Leitprinzip.' },
          { id: 'tr-3-5', front: 'Was beschreibt der Megatrend Mobilität?',
            back: 'Den Wandel hin zu vernetzten, multimodalen und klimafreundlicheren Formen der Fortbewegung.' },
          { id: 'tr-3-6', front: 'Was beschreibt der Megatrend Sicherheit?',
            back: 'Das wachsende Bedürfnis nach Schutz und Resilienz in einer vernetzten Welt – z. B. Cybersicherheit und Krisenvorsorge.' }
        ]
      },
      {
        id: 'tr-megatrends-2',
        title: 'Megatrends II: Mensch & Gesellschaft',
        cards: [
          { id: 'tr-4-1', front: 'Was beschreibt der Megatrend Silver Society?',
            back: 'Den demografischen Wandel: Menschen werden älter und bleiben länger aktiv, was Konsum und Arbeitswelt prägt.' },
          { id: 'tr-4-2', front: 'Was beschreibt der Megatrend Individualisierung?',
            back: 'Die wachsende Bedeutung von Selbstverwirklichung und persönlicher Wahlfreiheit in Lebensstil und Konsum.' },
          { id: 'tr-4-3', front: 'Was beschreibt der Megatrend New Work?',
            back: 'Den Wandel der Arbeitswelt hin zu Sinn, Flexibilität, Selbstbestimmung und neuen Formen der Zusammenarbeit.' },
          { id: 'tr-4-4', front: 'Was beschreibt der Megatrend Gesundheit?',
            back: 'Gesundheit wird zum zentralen Lebensziel und umfasst Prävention, Wohlbefinden und einen bewussten Lebensstil.' },
          { id: 'tr-4-5', front: 'Was beschreibt der Megatrend Gender Shift?',
            back: 'Den Wandel traditioneller Geschlechterrollen hin zu mehr Gleichberechtigung und Vielfalt in Beruf und Familie.' },
          { id: 'tr-4-6', front: 'Was beschreibt der Megatrend Wissenskultur?',
            back: 'Wissen wird zur wichtigsten Ressource; lebenslanges Lernen und offener Zugang zu Bildung gewinnen an Bedeutung.' }
        ]
      },
      {
        id: 'tr-unternehmen',
        title: 'Trends im Unternehmen nutzen',
        cards: [
          { id: 'tr-5-1', front: 'Was ist Trendscouting?',
            back: 'Das systematische Aufspüren und Beobachten neuer Entwicklungen, z. B. durch Recherche, Netzwerke und Feldbeobachtung.' },
          { id: 'tr-5-2', front: 'Was ist Corporate Foresight?',
            back: 'Die strategische Zukunftsarbeit im Unternehmen, um Veränderungen früh zu erkennen und in Entscheidungen einzubeziehen.' },
          { id: 'tr-5-3', front: 'Welche Phasen hat der Gartner Hype Cycle?',
            back: 'Technologischer Auslöser, Gipfel der überzogenen Erwartungen, Tal der Enttäuschungen, Pfad der Erleuchtung, Plateau der Produktivität.' },
          { id: 'tr-5-4', front: 'Was ist disruptive Innovation (nach Clayton Christensen)?',
            back: 'Eine zunächst einfache, günstige Neuerung, die etablierte Anbieter und Märkte mit der Zeit verdrängt.' },
          { id: 'tr-5-5', front: 'Was unterscheidet die Early Adopters von der Early Majority?',
            back: 'Early Adopters übernehmen Neuerungen früh und meinungsführend, die Early Majority folgt, sobald der Nutzen erwiesen ist.' },
          { id: 'tr-5-6', front: 'Wie leitet man aus einem Megatrend Geschäftschancen ab?',
            back: 'Man analysiert, welche Bedürfnisse und Probleme der Trend bei Zielgruppen erzeugt, und entwickelt passende Angebote dafür.' }
        ]
      }
    ]
  },

  /* ==========================================================
   * NACHHALTIGKEIT (Grün)
   * ========================================================== */
  {
    id: 'nachhaltigkeit',
    name: 'Nachhaltigkeit',
    color: 'green',
    icon: '🌱',
    description: 'Ökologische, ökonomische und soziale Nachhaltigkeit',
    topics: [
      {
        id: 'na-grundlagen',
        title: 'Grundlagen & Geschichte',
        cards: [
          { id: 'na-1-1', front: 'Wer prägte den Begriff Nachhaltigkeit und in welchem Zusammenhang?',
            back: 'Hans Carl von Carlowitz 1713 in der Forstwirtschaft: Es soll nur so viel Holz geschlagen werden, wie nachwächst.' },
          { id: 'na-1-2', front: 'Wie definiert der Brundtland-Bericht (1987) nachhaltige Entwicklung?',
            back: 'Entwicklung, die die Bedürfnisse der Gegenwart befriedigt, ohne die Möglichkeiten künftiger Generationen zu gefährden.' },
          { id: 'na-1-3', front: 'Was besagt das Drei-Säulen-Modell?',
            back: 'Nachhaltigkeit erfordert ein Gleichgewicht der ökologischen, ökonomischen und sozialen Dimension.' },
          { id: 'na-1-4', front: 'Was unterscheidet starke von schwacher Nachhaltigkeit?',
            back: 'Schwache Nachhaltigkeit hält Naturkapital für ersetzbar durch Sachkapital, starke Nachhaltigkeit hält es für nicht ersetzbar.' },
          { id: 'na-1-5', front: 'Was war der Erdgipfel von Rio 1992?',
            back: 'Die UN-Konferenz für Umwelt und Entwicklung, auf der u. a. die Agenda 21 als globales Aktionsprogramm beschlossen wurde.' },
          { id: 'na-1-6', front: 'Was ist das Konzept der planetaren Grenzen?',
            back: 'Neun ökologische Belastungsgrenzen der Erde (Rockström u. a., 2009), deren Überschreitung die Stabilität des Erdsystems gefährdet.' }
        ]
      },
      {
        id: 'na-agenda',
        title: 'Agenda 2030 & internationale Abkommen',
        cards: [
          { id: 'na-2-1', front: 'Was sind die SDGs?',
            back: 'Die 17 Ziele für nachhaltige Entwicklung (Sustainable Development Goals) der Vereinten Nationen.' },
          { id: 'na-2-2', front: 'Wann und von wem wurde die Agenda 2030 beschlossen?',
            back: '2015 von allen Mitgliedstaaten der Vereinten Nationen; sie umfasst 17 Ziele mit 169 Unterzielen.' },
          { id: 'na-2-3', front: 'Nenne drei Beispiele für SDGs.',
            back: 'Keine Armut (SDG 1), Hochwertige Bildung (SDG 4) und Maßnahmen zum Klimaschutz (SDG 13).' },
          { id: 'na-2-4', front: 'Was ist das zentrale Ziel des Pariser Klimaabkommens (2015)?',
            back: 'Die Erderwärmung auf deutlich unter 2 °C gegenüber vorindustriellem Niveau zu begrenzen, möglichst auf 1,5 °C.' },
          { id: 'na-2-5', front: 'Was war das Kyoto-Protokoll?',
            back: 'Das 1997 beschlossene erste völkerrechtlich verbindliche Abkommen mit Emissionsminderungszielen für Industrieländer.' },
          { id: 'na-2-6', front: 'Was ist der European Green Deal?',
            back: 'Das Programm der EU-Kommission mit dem Ziel, die EU bis 2050 klimaneutral zu machen.' }
        ]
      },
      {
        id: 'na-klima',
        title: 'Klimaschutz & CO₂-Bilanz',
        cards: [
          { id: 'na-3-1', front: 'Was ist der Treibhauseffekt?',
            back: 'Treibhausgase halten Wärmestrahlung in der Atmosphäre zurück; durch zusätzliche Emissionen verstärkt sich die Erderwärmung.' },
          { id: 'na-3-2', front: 'Was bedeutet CO₂-Äquivalent (CO₂e)?',
            back: 'Eine Maßeinheit, die die Klimawirkung verschiedener Treibhausgase auf die Wirkung von CO₂ umrechnet.' },
          { id: 'na-3-3', front: 'Was umfassen Scope 1, 2 und 3 nach dem GHG Protocol?',
            back: 'Scope 1: direkte Emissionen, Scope 2: eingekaufte Energie, Scope 3: alle übrigen Emissionen der Wertschöpfungskette.' },
          { id: 'na-3-4', front: 'Was ist der ökologische Fußabdruck?',
            back: 'Die Fläche, die nötig ist, um den Ressourcenverbrauch und die Emissionen eines Menschen oder Landes dauerhaft zu decken.' },
          { id: 'na-3-5', front: 'Was unterscheidet Klimaneutralität von Net Zero?',
            back: 'Klimaneutral erlaubt oft Ausgleich per Zertifikat; Net Zero verlangt starke Reduktion und nur Restemissionen werden ausgeglichen.' },
          { id: 'na-3-6', front: 'Was ist der Earth Overshoot Day?',
            back: 'Der Tag im Jahr, an dem die Menschheit mehr Ressourcen verbraucht hat, als die Erde im ganzen Jahr erneuern kann.' }
        ]
      },
      {
        id: 'na-unternehmen',
        title: 'Nachhaltigkeit im Unternehmen',
        cards: [
          { id: 'na-4-1', front: 'Was bedeutet CSR (Corporate Social Responsibility)?',
            back: 'Die freiwillige gesellschaftliche Verantwortung von Unternehmen für die Auswirkungen ihres Handelns auf Umwelt und Gesellschaft.' },
          { id: 'na-4-2', front: 'Wofür steht ESG?',
            back: 'Environmental, Social und Governance – drei Kriterien, nach denen die Nachhaltigkeit von Unternehmen und Investments bewertet wird.' },
          { id: 'na-4-3', front: 'Was ist Greenwashing?',
            back: 'Wenn sich ein Unternehmen durch Werbung umweltfreundlicher darstellt, als es tatsächlich ist.' },
          { id: 'na-4-4', front: 'Was regelt die CSRD der EU?',
            back: 'Die Corporate Sustainability Reporting Directive verpflichtet Unternehmen zu einer standardisierten Nachhaltigkeitsberichterstattung.' },
          { id: 'na-4-5', front: 'Was verlangt das deutsche Lieferkettengesetz (LkSG)?',
            back: 'Große Unternehmen müssen Sorgfaltspflichten zu Menschenrechten und Umweltschutz in ihren Lieferketten erfüllen.' },
          { id: 'na-4-6', front: 'Was ist das Triple-Bottom-Line-Konzept?',
            back: 'Unternehmenserfolg wird nicht nur am Gewinn gemessen, sondern gleichwertig an People, Planet und Profit.' }
        ]
      },
      {
        id: 'na-strategien',
        title: 'Strategien & Kreislaufwirtschaft',
        cards: [
          { id: 'na-5-1', front: 'Was ist die Effizienzstrategie?',
            back: 'Mit weniger Ressourcen- und Energieeinsatz denselben Nutzen erzielen, z. B. durch sparsamere Technik.' },
          { id: 'na-5-2', front: 'Was ist die Konsistenzstrategie?',
            back: 'Stoffströme naturverträglich gestalten, z. B. durch erneuerbare Energien und geschlossene Materialkreisläufe.' },
          { id: 'na-5-3', front: 'Was ist die Suffizienzstrategie?',
            back: 'Den Verbrauch durch ein genügsameres Konsumverhalten verringern – also bewusst weniger nutzen und besitzen.' },
          { id: 'na-5-4', front: 'Was ist der Rebound-Effekt?',
            back: 'Effizienzgewinne werden durch Mehrverbrauch teilweise oder ganz aufgezehrt, weil Nutzung günstiger wird.' },
          { id: 'na-5-5', front: 'Was ist Kreislaufwirtschaft (Circular Economy)?',
            back: 'Ein Wirtschaftsmodell, in dem Produkte und Materialien möglichst lange genutzt, repariert und wiederverwertet werden.' },
          { id: 'na-5-6', front: 'Was bedeutet Cradle to Cradle?',
            back: 'Produkte werden so gestaltet, dass alle Materialien nach der Nutzung vollständig in biologische oder technische Kreisläufe zurückkehren.' }
        ]
      }
    ]
  }
];
