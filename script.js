
// COMPTEUR DE VISITES GHOSTFACE

let visites = localStorage.getItem("ghostface_visites");

// Si aucune visite n'existe
if (visites === null) {
    visites = 0;
}

// Ajouter une visite
visites++;

// Sauvegarder le nombre
localStorage.setItem("ghostface_visites", visites);

// Afficher le compteur
document.getElementById("visits").textContent = visites;


// OUVERTURE DU PANNEAU DE CONFIGURATION

const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");

settingsBtn.addEventListener("click", function() {
    settingsPanel.classList.toggle("active");
});
// ENREGISTREMENT DES LIENS
document.getElementById("saveSettings").addEventListener("click", function() {

    const liens = {
        discord: document.getElementById("discordUrl").value,
        tiktok: document.getElementById("tiktokUrl").value,
        instagram: document.getElementById("instagramUrl").value,
        youtube: document.getElementById("youtubeUrl").value
    };

    localStorage.setItem("ghostface_liens", JSON.stringify(liens));

    document.getElementById("discordLink").href = liens.discord || "https://discord.com/";
    document.getElementById("tiktokLink").href = liens.tiktok || "https://www.tiktok.com/";
    document.getElementById("instagramLink").href = liens.instagram || "https://www.instagram.com/";
    document.getElementById("youtubeLink").href = liens.youtube || "https://www.youtube.com/";

    document.getElementById("saveMessage").textContent = "Liens enregistrés !";
});
// CHARGEMENT DES LIENS ENREGISTRÉS
const liensSauvegardes = JSON.parse(
    localStorage.getItem("ghostface_liens") || "{}"
);

if (liensSauvegardes.discord) {
    document.getElementById("discordUrl").value = liensSauvegardes.discord;
    document.getElementById("discordLink").href = liensSauvegardes.discord;
}

if (liensSauvegardes.tiktok) {
    document.getElementById("tiktokUrl").value = liensSauvegardes.tiktok;
    document.getElementById("tiktokLink").href = liensSauvegardes.tiktok;
}

if (liensSauvegardes.instagram) {
    document.getElementById("instagramUrl").value = liensSauvegardes.instagram;
    document.getElementById("instagramLink").href = liensSauvegardes.instagram;
}

if (liensSauvegardes.youtube) {
    document.getElementById("youtubeUrl").value = liensSauvegardes.youtube;
    document.getElementById("youtubeLink").href = liensSauvegardes.youtube;
}
// CHANGEMENT DE PHOTO DE PROFIL
const profileUpload = document.getElementById("profileUpload");
const profileImage = document.querySelector(".profile img");

profileUpload.addEventListener("change", function() {
    const fichier = profileUpload.files[0];

    if (fichier) {
        const lecteur = new FileReader();

        lecteur.onload = function(e) {
            profileImage.src = e.target.result;
            localStorage.setItem("ghostface_photo", e.target.result);
        };

        lecteur.readAsDataURL(fichier);
    }
});
// CHARGEMENT DE LA PHOTO ENREGISTRÉE
const photoSauvegardee = localStorage.getItem("ghostface_photo");

if (photoSauvegardee) {
    document.querySelector(".profile img").src = photoSauvegardee;
}
// MODIFICATION DU NOM ET DE LA DESCRIPTION
document.getElementById("saveSettings").addEventListener("click", function() {

    const nom = document.getElementById("profileName").value;
    const description = document.getElementById("profileDescription").value;

    if (nom.trim() !== "") {
        document.querySelector(".profile h1").textContent = nom;
        localStorage.setItem("ghostface_nom", nom);
    }

    if (description.trim() !== "") {
        document.querySelector(".profile p").textContent = description;
        localStorage.setItem("ghostface_description", description);
    }

    document.getElementById("saveMessage").textContent = "Profil mis à jour !";
});
// CHARGEMENT DU NOM ET DE LA DESCRIPTION
const nomSauvegarde = localStorage.getItem("ghostface_nom");
const descriptionSauvegardee = localStorage.getItem("ghostface_description");

if (nomSauvegarde) {
    document.querySelector(".profile h1").textContent = nomSauvegarde;
    document.getElementById("profileName").value = nomSauvegarde;
}

if (descriptionSauvegardee) {
    document.querySelector(".profile p").textContent = descriptionSauvegardee;
    document.getElementById("profileDescription").value = descriptionSauvegardee;
}
// CHANGEMENT DE L'IMAGE DE FOND
const backgroundUpload = document.getElementById("backgroundUpload");

backgroundUpload.addEventListener("change", function() {
    const fichier = backgroundUpload.files[0];

    if (fichier) {
        const lecteur = new FileReader();

        lecteur.onload = function(e) {
            document.body.style.backgroundImage = `
                linear-gradient(rgba(5,0,12,.55), rgba(5,0,12,.75)),
                url("${e.target.result}")
            `;

            document.body.style.backgroundSize = "cover";
            document.body.style.backgroundPosition = "center";
            document.body.style.backgroundAttachment = "fixed";

            localStorage.setItem("ghostface_fond", e.target.result);
        };

        lecteur.readAsDataURL(fichier);
    }
});
// CHARGEMENT DE L'IMAGE DE FOND
const fondSauvegarde = localStorage.getItem("ghostface_fond");

if (fondSauvegarde) {
    document.body.style.backgroundImage = `
        linear-gradient(rgba(5,0,12,.55), rgba(5,0,12,.75)),
        url("${fondSauvegarde}")
    `;

    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";
}