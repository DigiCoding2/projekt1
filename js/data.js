/*
 * STUDIENINHALTE
 * --------------
 * Hier kommen die Karteikarten für jedes Fach hinein.
 * Aufbau:
 *   Fach  -> topics (Themen)  -> cards (Karteikarten)
 *   Karte -> { id, front: "Frage / Begriff", back: "Antwort / Erklärung" }
 *
 * Wichtig: Jede id muss eindeutig sein (der Lernfortschritt wird darüber gespeichert).
 * Das Quiz wird automatisch aus den Karten eines Fachs erzeugt
 * (richtige Antwort + falsche Antworten aus anderen Karten).
 *
 * Farben: "green", "pink", "purple"
 */

const SUBJECTS = [
  {
    id: 'businessplanung',
    name: 'Businessplanung',
    color: 'purple',
    icon: '📊',
    description: 'Geschäftsmodelle, Markt- & Wettbewerbsanalyse, Finanzplanung',
    topics: [
      {
        id: 'bp-beispiel',
        title: 'Beispielthema (Platzhalter)',
        demo: true,
        cards: [
          { id: 'bp-beispiel-1', front: 'Beispielfrage 1 – Businessplanung', back: 'Beispielantwort A' },
          { id: 'bp-beispiel-2', front: 'Beispielfrage 2 – Businessplanung', back: 'Beispielantwort B' },
          { id: 'bp-beispiel-3', front: 'Beispielfrage 3 – Businessplanung', back: 'Beispielantwort C' },
          { id: 'bp-beispiel-4', front: 'Beispielfrage 4 – Businessplanung', back: 'Beispielantwort D' }
        ]
      }
    ]
  },
  {
    id: 'trends',
    name: 'Trends & Megatrends',
    color: 'pink',
    icon: '🚀',
    description: 'Trendforschung, Megatrends und ihre Auswirkungen',
    topics: [
      {
        id: 'tr-beispiel',
        title: 'Beispielthema (Platzhalter)',
        demo: true,
        cards: [
          { id: 'tr-beispiel-1', front: 'Beispielfrage 1 – Trends', back: 'Beispielantwort A' },
          { id: 'tr-beispiel-2', front: 'Beispielfrage 2 – Trends', back: 'Beispielantwort B' },
          { id: 'tr-beispiel-3', front: 'Beispielfrage 3 – Trends', back: 'Beispielantwort C' },
          { id: 'tr-beispiel-4', front: 'Beispielfrage 4 – Trends', back: 'Beispielantwort D' }
        ]
      }
    ]
  },
  {
    id: 'nachhaltigkeit',
    name: 'Nachhaltigkeit',
    color: 'green',
    icon: '🌱',
    description: 'Ökologische, ökonomische und soziale Nachhaltigkeit',
    topics: [
      {
        id: 'na-beispiel',
        title: 'Beispielthema (Platzhalter)',
        demo: true,
        cards: [
          { id: 'na-beispiel-1', front: 'Beispielfrage 1 – Nachhaltigkeit', back: 'Beispielantwort A' },
          { id: 'na-beispiel-2', front: 'Beispielfrage 2 – Nachhaltigkeit', back: 'Beispielantwort B' },
          { id: 'na-beispiel-3', front: 'Beispielfrage 3 – Nachhaltigkeit', back: 'Beispielantwort C' },
          { id: 'na-beispiel-4', front: 'Beispielfrage 4 – Nachhaltigkeit', back: 'Beispielantwort D' }
        ]
      }
    ]
  }
];
