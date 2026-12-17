// Words of the Padres de la Patria on law and justice, shown on the home page and in the footer.
// Each one is quoted in its original Spanish with its source; the English and German lines are our own translation.
// Wording follows Vetilio Alfau Durán, "Ideario de Duarte y su Proyecto de Constitución" (Academia Dominicana de la
// Historia, 2006), with today's accents. The Proyecto de Ley Fundamental was drafted in 1844 and first published in
// Letras y Ciencias, no. 164, in 1889. Check against that book before changing any.
const PROYECTO = (art) => ({ es: `Proyecto de Ley Fundamental, 1844, art. ${art}`, en: `Draft Fundamental Law, 1844, art. ${art}`, de: `Entwurf des Grundgesetzes, 1844, Art. ${art}` });
module.exports = [
  { who: 'Juan Pablo Duarte', src: PROYECTO('1'),
    es: 'La ley es la regla a la cual deben acomodar sus actos, así los gobernados como los gobernantes.',
    en: 'The law is the rule to which both the governed and those who govern must fit their acts.', de: 'Das Gesetz ist die Regel, nach der Regierte wie Regierende ihr Handeln ausrichten müssen.' },
  { who: 'Juan Pablo Duarte', src: PROYECTO('13 bis'),
    es: 'Ningún poder de la tierra es ilimitado, ni el de la ley tampoco.',
    en: 'No power on earth is unlimited, not even that of the law.', de: 'Keine Macht auf Erden ist unbegrenzt, auch nicht die des Gesetzes.' },
  { who: 'Juan Pablo Duarte', src: PROYECTO('13 bis'),
    es: 'Todo poder dominicano está y deberá estar siempre limitado por la ley y esta por la justicia, la cual consiste en dar a cada uno lo que en derecho le pertenezca.',
    en: 'Every Dominican power is and must always be limited by the law, and the law by justice, which consists in giving each person what is theirs by right.', de: 'Jede dominikanische Gewalt ist und muss stets durch das Gesetz begrenzt sein, und das Gesetz durch die Gerechtigkeit, die darin besteht, jedem zu geben, was ihm von Rechts wegen zusteht.' },
  { who: 'Juan Pablo Duarte', src: PROYECTO('11'),
    es: 'Ninguno podrá ser juzgado sino con arreglo a la ley vigente y anterior a su delito.',
    en: 'No one may be tried except under the law in force before the offence.', de: 'Niemand darf anders verurteilt werden als nach dem Gesetz, das vor der Tat galt.' },
  { who: 'Juan Pablo Duarte', src: PROYECTO('12'),
    es: 'Lo que la ley no prohíbe, ninguna persona, sea o no sea autoridad, tiene derecho a prohibirlo.',
    en: 'What the law does not forbid, no person, whether in authority or not, has the right to forbid.', de: 'Was das Gesetz nicht verbietet, darf niemand verbieten, ob mit Amtsgewalt oder ohne.' },
  { who: 'Juan Pablo Duarte', src: { es: 'A los puertoplateños, 1844', en: 'To the people of Puerto Plata, 1844', de: 'An die Bevölkerung von Puerto Plata, 1844' },
    es: 'Sed justos lo primero, si queréis ser felices.',
    en: 'Be just first of all, if you wish to be happy.', de: 'Seid vor allem gerecht, wenn ihr glücklich sein wollt.' },
];
