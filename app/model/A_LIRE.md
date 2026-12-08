# Le modèle d'IA va ici 🧠

Ce dossier est vide pour l'instant : c'est **toi** qui vas entraîner l'IA !

1. Va sur https://teachablemachine.withgoogle.com → **Commencer** → **Projet d'image** → **Modèle d'image standard**.
2. Crée tes classes (ex. `Mug`, `Badge`, `Clavier`), **plus une classe `Rien`** avec des photos du fond vide.
3. Ajoute 50 à 100 photos par classe, sous des angles, des distances et des éclairages variés.
4. Clique sur **Entraîner le modèle**, puis teste-le dans l'aperçu.
5. **Exporter le modèle** → onglet **TensorFlow.js** → **Télécharger**.
6. Dézippe et copie ces 3 fichiers **ici**, dans ce dossier :
   - `model.json`
   - `metadata.json`
   - `weights.bin`

Ensuite, dans `app.js`, adapte `INFOS_CLASSES` avec les noms **exacts** de tes classes.
