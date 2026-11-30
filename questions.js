"use strict";

window.QUIZ_QUESTIONS = [
  {
    id: "algo-01",
    category: "Algorithmique et logique",
    difficulty: "facile",
    prompt: "Quelle est la valeur de `total` après ces affectations ?",
    code: "total ← 4\ntotal ← total + 3",
    answers: ["3", "4", "7", "12"],
    correctIndex: 2,
    explanation: "La seconde affectation lit l’ancienne valeur de total (4), lui ajoute 3, puis stocke le résultat 7."
  },
  {
    id: "algo-02",
    category: "Algorithmique et logique",
    difficulty: "facile",
    prompt: "Quelle instruction s’exécute lorsque `age` vaut 16 ?",
    code: "SI age >= 18 ALORS\n  afficher \"majeur\"\nSINON\n  afficher \"mineur\"\nFIN SI",
    answers: ["« majeur »", "« mineur »", "Les deux messages", "Aucun message"],
    correctIndex: 1,
    explanation: "La condition 16 >= 18 est fausse. Le bloc SINON s’exécute donc."
  },
  {
    id: "algo-03",
    category: "Algorithmique et logique",
    difficulty: "moyen",
    prompt: "Combien de fois le corps de cette boucle s’exécute-t-il ?",
    code: "i ← 0\nTANT QUE i < 3\n  i ← i + 1\n  afficher(i)\nFIN TANT QUE",
    answers: ["2 fois", "3 fois", "4 fois", "La boucle ne se termine pas"],
    correctIndex: 1,
    explanation: "À chaque passage, i augmente de 1 avant l’affichage. La boucle s’exécute pour i égal à 0, 1 et 2, soit trois fois, puis s’arrête quand i vaut 3."
  },
  {
    id: "algo-04",
    category: "Algorithmique et logique",
    difficulty: "moyen",
    prompt: "Dans quelle situation l’expression `A ET B` est-elle vraie ?",
    answers: ["Quand A ou B est vraie", "Uniquement quand A et B sont vraies", "Uniquement quand A est fausse", "Quand A et B sont fausses"],
    correctIndex: 1,
    explanation: "L’opérateur logique ET ne renvoie vrai que si ses deux opérandes sont vrais."
  },
  {
    id: "algo-05",
    category: "Algorithmique et logique",
    difficulty: "moyen",
    prompt: "Un tableau contient les valeurs `[8, 3, 6]`. Quelle valeur trouve-t-on à l’index 1 si les index commencent à 0 ?",
    answers: ["8", "3", "6", "1"],
    correctIndex: 1,
    explanation: "Avec un index de départ à 0, l’index 0 désigne 8, l’index 1 désigne 3 et l’index 2 désigne 6."
  },
  {
    id: "algo-06",
    category: "Algorithmique et logique",
    difficulty: "moyen",
    prompt: "Que calcule cette fonction pour `n = 4` ?",
    code: "FONCTION doubler(n)\n  RETOURNER n * 2\nFIN FONCTION",
    answers: ["2", "4", "6", "8"],
    correctIndex: 3,
    explanation: "La fonction multiplie son paramètre par 2 et retourne le résultat : 4 × 2 = 8."
  },
  {
    id: "algo-07",
    category: "Algorithmique et logique",
    difficulty: "difficile",
    prompt: "Quelle valeur est affichée par ce pseudocode ?",
    code: "somme ← 0\nPOUR i DE 1 À 4\n  somme ← somme + i\nFIN POUR\nafficher(somme)",
    answers: ["4", "6", "10", "15"],
    correctIndex: 2,
    explanation: "La variable somme accumule 1 + 2 + 3 + 4, ce qui donne 10."
  },
  {
    id: "go-01",
    category: "Programmation Go",
    difficulty: "facile",
    prompt: "Quelle déclaration crée une variable `score` de type `int` initialisée à 10 en Go ?",
    answers: ["`var score int = 10`", "`let score int = 10`", "`const score := 10`", "`int score = 10`"],
    correctIndex: 0,
    explanation: "La forme explicite en Go est `var nom type = valeur`. Le mot-clé `let` n’existe pas en Go."
  },
  {
    id: "go-02",
    category: "Programmation Go",
    difficulty: "facile",
    prompt: "Quel type Go convient à une valeur décimale comme `3.14` ?",
    answers: ["`int`", "`bool`", "`float64`", "`byte`"],
    correctIndex: 2,
    explanation: "`float64` est le type flottant usuel pour représenter des nombres décimaux en Go."
  },
  {
    id: "go-03",
    category: "Programmation Go",
    difficulty: "moyen",
    prompt: "Quel est le rôle de `i++` dans une boucle Go ?",
    answers: ["Décrémenter i de 1", "Incrémenter i de 1", "Multiplier i par 2", "Réinitialiser i à 0"],
    correctIndex: 1,
    explanation: "En Go, `i++` est une instruction qui augmente i de 1. Elle n’est pas une expression et ne peut pas être utilisée comme une valeur."
  },
  {
    id: "go-04",
    category: "Programmation Go",
    difficulty: "moyen",
    prompt: "Que renvoie `len` pour une chaîne Go contenant `é` ?",
    answers: ["Toujours 1, car il y a un caractère", "Le nombre d’octets de la chaîne", "Le nombre de mots", "Le nombre de bits"],
    correctIndex: 1,
    explanation: "En Go, une chaîne est une suite d’octets UTF-8. `len(\"é\")` vaut 2, car ce caractère occupe deux octets. Pour compter les runes, on peut utiliser `utf8.RuneCountInString`."
  },
  {
    id: "go-05",
    category: "Programmation Go",
    difficulty: "difficile",
    prompt: "Quelle fonction de `strconv` convertit la chaîne décimale `\"42\"` en entier ?",
    answers: ["`strconv.Itoa(\"42\")`", "`strconv.Atoi(\"42\")`", "`strconv.ParseBool(\"42\")`", "`strconv.FormatInt(\"42\")`"],
    correctIndex: 1,
    explanation: "`strconv.Atoi` analyse une chaîne en entier et renvoie deux valeurs : l’entier obtenu et une erreur éventuelle."
  },
  {
    id: "go-06",
    category: "Programmation Go",
    difficulty: "moyen",
    prompt: "Quelle valeur décimale est représentée à la fois par `1010` en binaire et `A` en hexadécimal ?",
    answers: ["8", "10", "12", "1010"],
    correctIndex: 1,
    explanation: "`1010₂` vaut 8 + 2 = 10. En hexadécimal, `A` représente aussi 10 en base 10."
  },
  {
    id: "html-01",
    category: "HTML et CSS",
    difficulty: "facile",
    prompt: "Dans quelle partie d’un document HTML place-t-on ce lien pour charger une feuille CSS externe ?",
    code: "<link rel=\"stylesheet\" href=\"quizz.css\">",
    answers: [
      "Dans l’élément `<head>`, via une balise `<link>` et son attribut `href`",
      "Dans l’élément `<body>`, via une balise `<style>` et son attribut `src`",
      "Dans l’élément `<title>`, via une balise `<css>`",
      "Après `</html>`, via une balise `<script>`"
    ],
    correctIndex: 0,
    explanation: "La structure d’un document place les métadonnées dans `<head>`. Une feuille CSS externe s’y relie avec `<link rel=\"stylesheet\" href=\"...\">`."
  },
  {
    id: "html-02",
    category: "HTML et CSS",
    difficulty: "moyen",
    prompt: "Quelle règle cible la classe `carte` et fixe ses éléments par rapport à la fenêtre ?",
    answers: [
      "`#carte { position: fixed; }`",
      "`.carte { position: fixed; }`",
      "`carte { position: fixed; }`",
      "`.carte { display: fixed; }`"
    ],
    correctIndex: 1,
    explanation: "Le point sélectionne une classe CSS, tandis que le dièse cible un identifiant. `position: fixed` place l’élément relativement à la fenêtre du navigateur."
  },
  {
    id: "html-03",
    category: "HTML et CSS",
    difficulty: "difficile",
    prompt: "Avec `display: flex` et `flex-direction: row`, quelle propriété répartit les éléments sur l’axe horizontal principal ?",
    answers: ["`align-items`", "`justify-content`", "`flex-wrap`", "`align-content`"],
    correctIndex: 1,
    explanation: "En flexbox, `justify-content` aligne et distribue les éléments sur l’axe principal, horizontal lorsque `flex-direction` vaut `row`."
  },
  {
    id: "js-01",
    category: "JavaScript",
    difficulty: "facile",
    prompt: "Quel mot-clé faut-il privilégier pour une variable qui ne sera pas réaffectée ?",
    answers: ["`var`", "`let`", "`const`", "`static`"],
    correctIndex: 2,
    explanation: "`const` empêche la réaffectation de la variable. Pour un objet ou un tableau, cela n’empêche pas de modifier son contenu."
  },
  {
    id: "js-02",
    category: "JavaScript",
    difficulty: "moyen",
    prompt: "Quel est le résultat de `nombres.length` après cette déclaration ?",
    code: "const nombres = [4, 7, 9];",
    answers: ["2", "3", "4", "9"],
    correctIndex: 1,
    explanation: "La propriété `length` d’un tableau donne son nombre d’éléments. Ce tableau en contient trois."
  },
  {
    id: "js-03",
    category: "JavaScript",
    difficulty: "moyen",
    prompt: "Quelle méthode enregistre un gestionnaire appelé lors d’un clic sur un bouton ?",
    answers: ["`button.on(\"click\", handler)`", "`button.addEventListener(\"click\", handler)`", "`button.listen(\"click\", handler)`", "`button.click(handler)`"],
    correctIndex: 1,
    explanation: "`addEventListener` est la méthode standard du DOM pour écouter un événement sans écrire de gestionnaire inline."
  },
  {
    id: "js-04",
    category: "JavaScript",
    difficulty: "difficile",
    prompt: "Quel est le texte affiché après l’exécution de ce code ?",
    code: "const titre = document.querySelector(\"h1\");\ntitre.textContent = \"Bonjour\";",
    answers: ["Le contenu textuel de l’élément h1 devient « Bonjour »", "Un nouvel élément h1 est créé", "La page est rechargée", "Le titre est ajouté comme attribut HTML"],
    correctIndex: 0,
    explanation: "`querySelector` sélectionne le premier élément correspondant et `textContent` remplace son contenu textuel sans interpréter le texte comme du HTML."
  }
];
