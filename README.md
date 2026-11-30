# CODE QUEST

Quiz interactif de révision des bases de programmation, réalisé en HTML, CSS et JavaScript natif. Le quiz solo fonctionne localement ; le jeu en ligne à deux et le classement nécessitent un projet Supabase configuré et une page servie en HTTP ou HTTPS.

## Lancer le quiz

Ouvrir `index.html` directement dans le navigateur pour jouer en local, sans compte. Pour utiliser les comptes et le classement, configurer Supabase (voir ci-dessous) et ouvrir la page avec une origine HTTP ou HTTPS, par exemple via l’extension VS Code Live Server. Les scripts ne nécessitent ni compilation ni bibliothèque JavaScript externe. La police web est facultative : des polices système de remplacement sont utilisées hors ligne.

## Fichiers

- `index.html` contient les écrans d’accueil, de quiz et de résultats.
- `quizz.css` définit le thème sombre, la mise en page responsive et les animations.
- `questions.js` contient le tableau indépendant des 20 questions et est chargé avant le script principal.
- `supabase-config.js` contient l’URL et la clé publique du projet Supabase.
- `supabase-schema.sql` crée les tables, les règles d’accès et la vue du classement.
- `quizz.js` gère le quiz, le compte, l’envoi des résultats, le chronomètre, le record et le corrigé.

Les scripts sont chargés avec `defer`. Les fichiers `quizz.css` et `quizz.js` conservent les noms déjà présents dans le projet.

## Ajouter ou modifier une question

Modifier le tableau `window.QUIZ_QUESTIONS` dans `questions.js`. Chaque entrée suit cette forme :

```js
{
  id: "js-05",
  category: "JavaScript",
  difficulty: "facile",
  prompt: "Quel est le résultat ?",
  code: "const n = 2;",
  answers: ["1", "2", "3", "4"],
  correctIndex: 1,
  explanation: "La variable n contient la valeur 2."
}
```

`code` est facultatif. `correctIndex` est l’index (à partir de zéro) de l’unique bonne réponse. Les catégories et leurs effectifs sont définis dans `quizz.js` : pour garder la validation et la page d’accueil cohérentes, toute modification des catégories doit y être répercutée. Le quiz vérifie au démarrage qu’il y a 20 questions, quatre réponses par question, des identifiants uniques et les effectifs prévus.

## Fonctionnalités

- Ordre aléatoire des questions par Fisher–Yates.
- Réponse sélectionnable, validation unique, correction et explication.
- Progression, chronomètre sans limite, résultats et scores par matière.
- Record sauvegardé dans `localStorage` lorsque le navigateur l’autorise.
- Navigation au clavier, focus visible, annonces ARIA et respect de la préférence de réduction des animations.
- Défi en ligne à deux, chacun sur son ordinateur : choisis un pseudo, crée une salle et partage son code, ou rejoins celle de ton ami. Les deux joueurs répondent aux mêmes questions et voient leur classement à la fin.

Le meilleur score est enregistré dans le stockage local du navigateur sous la clé `code-quest-best-score`. Il peut être effacé depuis les paramètres de stockage du navigateur.

## Activer les comptes et le classement partagé

1. Créer un projet sur Supabase.
2. Dans **SQL Editor**, exécuter le contenu de `supabase-schema.sql`.
3. Dans les paramètres API du projet, copier l’URL du projet et sa **clé publishable** (ou l’ancienne clé `anon`) dans `supabase-config.js` :

   ```js
   window.SUPABASE_CONFIG = {
     url: "https://VOTRE-PROJET.supabase.co",
     anonKey: "VOTRE-CLE-PUBLISHABLE"
   };
   ```

   Cette clé est destinée au navigateur ; ne jamais y mettre la clé `service_role` ou une clé secrète.
4. Servir l’application par HTTP/HTTPS et ajouter son URL dans la liste des URL autorisées de Supabase Auth. Pour le déploiement, héberger les fichiers sur un hébergeur statique HTTPS.
5. Dans **Authentication > Providers > Anonymous**, activer les connexions anonymes. Aucun e-mail ni mot de passe n’est demandé aux joueurs.

Pour les salles à deux, exécuter également le script SQL complet de `supabase-schema.sql` (ou ajouter les tables et règles de salles si le schéma avait déjà été appliqué). Les deux joueurs doivent utiliser l’application servie en HTTP/HTTPS, configurer le même projet Supabase et se connecter avec leur compte. Le code de salle reste actif jusqu’à ce qu’un joueur quitte la salle ; les réponses sont synchronisées par requêtes périodiques au service Supabase.

Les joueurs choisissent seulement un pseudo public. Supabase crée en arrière-plan une session anonyme propre à chaque navigateur. Ils voient ensuite le meilleur score de chaque participant et peuvent envoyer leurs résultats. Le classement ne révèle pas les réponses individuelles.

### Limite d’intégrité des scores

La validation des réponses se fait dans le navigateur. Les règles Supabase empêchent un utilisateur de modifier les résultats d’un autre compte, mais elles ne peuvent pas prouver qu’un score envoyé par le navigateur est honnête : un utilisateur déterminé peut falsifier son propre score. Ce classement convient à la révision ou à un projet d’apprentissage, pas à une compétition avec récompenses. Une vérification fiable nécessite une fonction serveur (par exemple une Supabase Edge Function) et une conception empêchant de falsifier les réponses.
