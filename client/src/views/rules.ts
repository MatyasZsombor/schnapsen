import { h, mount } from "../dom";
import { lang } from "../i18n";
import { pageTitle } from "./common";

const RULES = {
  de: {
    title: "Spielregeln",
    intro:
      "Schnapsen wird zu zweit mit 20 Karten gespielt. Wer zuerst 66 Augen sammelt, gewinnt das Spiel.",
    sections: [
      [
        "Karten und Augen",
        "Gespielt wird mit doppeldeutschen Karten in den Farben Herz, Schellen, Eichel und Laub. Ass 11, Zehner 10, König 4, Ober 3, Unter 2. In jeder Farbe gibt es diese fünf Karten; zusammen sind es 120 Augen.",
      ],
      [
        "Geben",
        "Jeder bekommt 5 Karten. Die nächste Karte wird aufgedeckt und bestimmt die Trumpffarbe; sie liegt quer unter dem Talon (dem Stapel). Die Vorhand spielt aus.",
      ],
      [
        "Stiche",
        "Wer ausspielt, legt eine Karte; der andere legt eine dazu. Die höhere Karte der ausgespielten Farbe gewinnt, Trumpf sticht jede andere Farbe. Der Gewinner nimmt den Stich, zieht zuerst vom Talon und spielt als Nächster aus. Den ersten Stich legt jeder offen hin, damit beide sehen, wer schon einen Stich hat; deine eigenen Stiche kannst du jederzeit ansehen.",
      ],
      [
        "Solange der Talon offen ist",
        "Du musst weder Farbe bekennen noch stechen: Jede Karte ist erlaubt.",
      ],
      [
        "Talon leer oder zugedreht",
        "Ab jetzt gilt Farbzwang und Stichzwang: Du musst die ausgespielte Farbe bedienen und wenn möglich überstechen. Hast du die Farbe nicht, musst du mit Trumpf stechen.",
      ],
      [
        "20er und 40er",
        "Hast du König und Ober einer Farbe, kannst du beim Ausspielen ansagen und eine der beiden ausspielen: 20 Augen, in Trumpf 40. Die Augen zählen erst, wenn du einen Stich gemacht hast.",
      ],
      [
        "Trumpf austauschen",
        "Mit dem Trumpf-Unter kannst du beim Ausspielen die aufgedeckte Trumpfkarte unter dem Talon austauschen, solange der Talon offen ist, auch wenn nur noch eine Karte darauf liegt.",
      ],
      [
        "Zudrehen",
        "Beim Ausspielen kannst du den Talon zudrehen, solange noch mehr als eine Karte auf der Trumpfkarte liegt. Die Trumpfkarte wird dabei verdeckt auf den Talon gelegt. Dann wird nicht mehr gezogen und es gilt Farb- und Stichzwang. Erreichst du 66, zählt der Stand des Gegners beim Zudrehen. Schaffst du es nicht, bekommt der Gegner 2 Punkte (3, wenn er beim Zudrehen noch keinen Stich hatte).",
      ],
      [
        "Punkte",
        "Wer 66 Augen erreicht, gewinnt das Spiel: 1 Punkt, wenn der Gegner mindestens 33 Augen hat, 2 Punkte unter 33, 3 Punkte, wenn er keinen Stich hat. Erreicht niemand 66, gewinnt der letzte Stich (1 Punkt).",
      ],
      [
        "Bummerl",
        "Wer zuerst 7 Punkte hat, gewinnt das Bummerl. Der Verlierer bekommt ein Bummerl angeschrieben, bei 0:7 zwei (Schneider-Bummerl).",
      ],
      [
        "Regelvarianten",
        "Schnapsen wird je nach Region verschieden gespielt. Wer einen Tisch eröffnet, wählt die Regeln; im Wirtshaus gelten die Hausregeln. Oben steht die weiche Variante. Beim scharfen Schnapsen liegen alle Stiche verdeckt und dürfen nicht angesehen werden, Austauschen geht nicht vor dem ersten Stich und nicht mehr mit nur einer Karte auf dem Trumpf, angesagt wird erst nach dem ersten eigenen Stich und dann muss der König ausgespielt werden. Beim Turnierschnapsen zählt nach dem Zudrehen der Stand des Gegners am Ende des Spiels, und 0:7 zählt nur als ein Bummerl. Die einzelnen Regeln lassen sich auch frei mischen (nicht beim Online-Spiel).",
      ],
      [
        "Karten",
        "Gespielt wird mit doppeldeutschen Karten (Herz, Schellen, Eichel, Laub; König, Ober, Unter), mit einfachdeutschen Karten (dieselben Farben, aber ganze Figuren statt gespiegelter) oder mit französischen Karten (Herz, Karo, Kreuz, Pik; König, Dame, Bube). Die Regeln sind bei allen gleich; Ober und Dame sowie Unter und Bube entsprechen einander.",
      ],
      [
        "Zeit",
        "Für jeden Zug gibt es 45 Sekunden. Danach spielt der Computer eine Karte für dich. Wer den Tisch verlässt, verliert das laufende Bummerl.",
      ],
    ],
  },
  en: {
    title: "Rules",
    intro:
      "Schnapsen is played by two players with 20 cards. The first to collect 66 points wins the game.",
    sections: [
      [
        "Cards and points",
        "The game uses the Austrian double-German pack with the suits hearts, bells, acorns and leaves. Ace 11, Ten 10, King 4, Ober 3, Unter 2. Each suit has these five cards; together they are worth 120 points.",
      ],
      [
        "Dealing",
        "Each player gets 5 cards. The next card is turned face up and sets the trump suit; it lies across the bottom of the stock. The non-dealer leads first.",
      ],
      [
        "Tricks",
        "The leader plays a card and the other player adds one. The higher card of the suit led wins; a trump beats any other suit. The winner takes the trick, draws first from the stock and leads next. Each player's first trick lies face up, so both can see who has a trick; you can look at your own tricks at any time.",
      ],
      [
        "While the stock is open",
        "You need not follow suit or win the trick: any card is allowed.",
      ],
      [
        "Stock empty or closed",
        "From now on you must follow suit and win the trick if you can. Without the suit led you must play a trump if you have one.",
      ],
      [
        "Marriages (20 and 40)",
        "Holding King and Ober of a suit, you can announce them when leading and play one of the two: 20 points, 40 in trumps. The points count once you have won a trick.",
      ],
      [
        "Exchanging the trump",
        "When leading, you can swap the trump Unter for the face-up trump card while the stock is open, even when only one card lies on it.",
      ],
      [
        "Closing",
        "When leading, you can close the stock while more than one card lies on the trump card. The trump card is then turned face down onto the stock. No more cards are drawn and the strict rules apply. If you reach 66, the opponent's state at the moment of closing counts. If you fail, the opponent scores 2 points (3 if they had no trick when you closed).",
      ],
      [
        "Scoring",
        "Reaching 66 wins the game: 1 point if the opponent has at least 33, 2 points below 33, 3 points if they have no trick. If nobody reaches 66, the last trick wins (1 point).",
      ],
      [
        "Bummerl",
        "The first to 7 points wins the Bummerl; the loser gets a Bummerl marked against them, two when losing 0:7 (Schneider-Bummerl).",
      ],
      [
        "Rule variants",
        "Schnapsen is played differently from region to region. Whoever opens a table chooses the rules; at a pub the house rules apply. The rules above are soft Schnapsen. In sharp Schnapsen all tricks lie face down and may not be looked at, the exchange is not allowed before the first trick or with only one card on the trump card, and you may only announce after your first trick, leading the King. In tournament Schnapsen the opponent's points at the end of the hand count after closing, and 0:7 counts as one Bummerl only. The single rules can also be mixed freely (not for online play).",
      ],
      [
        "Cards",
        "You can play with double-German cards (hearts, bells, acorns, leaves; King, Ober, Unter), single-German cards (the same suits with full figures instead of mirrored ones) or French cards (hearts, diamonds, clubs, spades; King, Queen, Jack). The rules are the same for all; Ober and Queen, Unter and Jack correspond.",
      ],
      [
        "Time",
        "You have 45 seconds per move, then the computer plays a card for you. Leaving the table loses the current Bummerl.",
      ],
    ],
  },
};

export function rulesView(root: HTMLElement) {
  const rules = RULES[lang];
  mount(
    root,
    pageTitle(rules.title, rules.intro),
    h(
      "div",
      { class: "card-panel rules" },
      ...rules.sections.map(([title, text]) =>
        h("section", null, h("h2", null, title), h("p", null, text)),
      ),
    ),
  );
}
