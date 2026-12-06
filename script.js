// CONNEXION À SUPABASE

const SUPABASE_URL = "https://micjwbteaztmbfvmxgqv.supabase.co";
const SUPABASE_KEY = "sb_publishable_B6zZV1KAGhyWnQux4oldvg_jBwodryQ";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
console.log("Connexion Supabase prête :", supabaseClient);
supabaseClient
    .from("ghostface_settings")
    .select("*")
    .eq("id", 1)
    .single()
    .then(({ data, error }) => {
        if (error) {
            console.error("Erreur Supabase :", error);
        } else {
            console.log("Données GHOSTFACE :", data);
        }
    });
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

settingsBtn.addEventListener("click", async function() {
    const { data } = await supabaseClient.auth.getSession();

   if (data.session) {
    settingsPanel.classList.toggle("active");
    document.getElementById("loginPanel").classList.remove("active");
} else {
    settingsPanel.classList.remove("active");
    document.getElementById("loginPanel").classList.add("active");
}
});

// ENREGISTREMENT DES LIENS

document.getElementById("saveSettings").addEventListener("click", async function() {

    const { data: sessionData } = await supabaseClient.auth.getSession();

    if (!sessionData.session) {
        document.getElementById("saveMessage").textContent =
            "Connecte-toi d'abord !";
        return;
    }

    const liens = {
        discord: document.getElementById("discordUrl").value,
        tiktok: document.getElementById("tiktokUrl").value,
        instagram: document.getElementById("instagramUrl").value,
        youtube: document.getElementById("youtubeUrl").value
    };

    const { error } = await supabaseClient
        .from("ghostface_settings")
        .update({
            discord_url: liens.discord || null,
            tiktok_url: liens.tiktok || null,
            instagram_url: liens.instagram || null,
            youtube_url: liens.youtube || null
        })
        .eq("id", 1);

    if (error) {
        console.error("Erreur Supabase :", error);
        document.getElementById("saveMessage").textContent =
            "Erreur : " + error.message;
        return;
    }

    document.getElementById("discordLink").href =
        liens.discord || "https://discord.com/";

    document.getElementById("tiktokLink").href =
        liens.tiktok || "https://www.tiktok.com/";

    document.getElementById("instagramLink").href =
        liens.instagram || "https://www.instagram.com/";

    document.getElementById("youtubeLink").href =
        liens.youtube || "https://www.youtube.com/";

    document.getElementById("saveMessage").textContent =
        "Liens enregistrés dans Supabase !";
});

// CHARGEMENT DES LIENS ENREGISTRÉS

async function chargerLiens() {

    const { data, error } = await supabaseClient
        .from("ghostface_settings")
        .select("discord_url, tiktok_url, instagram_url, youtube_url")
        .eq("id", 1)
        .single();

    if (error) {
        console.error("Erreur chargement des liens :", error);
        return;
    }

    document.getElementById("discordUrl").value = data.discord_url || "";
    document.getElementById("tiktokUrl").value = data.tiktok_url || "";
    document.getElementById("instagramUrl").value = data.instagram_url || "";
    document.getElementById("youtubeUrl").value = data.youtube_url || "";

    document.getElementById("discordLink").href =
        data.discord_url || "https://discord.com/";

    document.getElementById("tiktokLink").href =
        data.tiktok_url || "https://www.tiktok.com/";

    document.getElementById("instagramLink").href =
        data.instagram_url || "https://www.instagram.com/";

    document.getElementById("youtubeLink").href =
        data.youtube_url || "https://www.youtube.com/";
}

chargerLiens();



 // PHOTO DE PROFIL GHOSTFACE

const profileUpload = document.getElementById("profileUpload");
const profileImage = document.querySelector(".profile img");

const bucketImages = "ghostface-images";
const nomPhoto = "profil-image";


// CHARGER LA PHOTO DEPUIS SUPABASE

async function chargerPhotoProfil() {

    const { data } = supabaseClient
        .storage
        .from(bucketImages)
        .getPublicUrl(nomPhoto);

    profileImage.src = data.publicUrl + "?t=" + Date.now();
}


// ENREGISTRER UNE NOUVELLE PHOTO

profileUpload.addEventListener("change", async function() {

    const fichier = profileUpload.files[0];

    if (!fichier) return;

    const { data: sessionData } =
        await supabaseClient.auth.getSession();

    if (!sessionData.session) {
        alert("Connecte-toi pour modifier la photo !");
        return;
    }

    if (!fichier.type.startsWith("image/")) {
        alert("Choisis un fichier image valide !");
        return;
    }

    const { error } = await supabaseClient
        .storage
        .from(bucketImages)
        .upload(nomPhoto, fichier, {
            upsert: true,
            contentType: fichier.type,
            cacheControl: "0"
        });

    if (error) {
        console.error("Erreur Supabase :", error);
        alert("Erreur : " + error.message);
        return;
    }

    await chargerPhotoProfil();

    alert("Nouvelle photo de profil enregistrée !");
});


// CHARGEMENT AU DÉMARRAGE

chargerPhotoProfil();




// MODIFICATION DU NOM ET DE LA DESCRIPTION

document.getElementById("saveSettings").addEventListener("click", async function() {

    const { data: sessionData } = await supabaseClient.auth.getSession();

    if (!sessionData.session) {
        document.getElementById("saveMessage").textContent =
            "Connecte-toi d'abord !";
        return;
    }

    const nom = document.getElementById("profileName").value;
    const description = document.getElementById("profileDescription").value;

    const { error } = await supabaseClient
        .from("ghostface_settings")
        .update({
            profile_name: nom,
            profile_description: description
        })
        .eq("id", 1);

    if (error) {
        console.error("Erreur Supabase :", error);
        document.getElementById("saveMessage").textContent =
            "Erreur : " + error.message;
        return;
    }

    document.querySelector(".profile h1").textContent = nom;
    document.querySelector(".profile p").textContent = description;

    document.getElementById("saveMessage").textContent =
        "Profil enregistré dans Supabase !";
});

// CHARGEMENT DU NOM ET DE LA DESCRIPTION

async function chargerProfil() {

    const { data, error } = await supabaseClient
        .from("ghostface_settings")
        .select("profile_name, profile_description")
        .eq("id", 1)
        .single();

    if (error) {
        console.error("Erreur chargement du profil :", error);
        return;
    }

    document.querySelector(".profile h1").textContent =
        data.profile_name || "GHOSTFACE";

    document.querySelector(".profile p").textContent =
        data.profile_description || "Bienvenue dans mon univers.";

    document.getElementById("profileName").value =
        data.profile_name || "";

    document.getElementById("profileDescription").value =
        data.profile_description || "";
}

chargerProfil();


// IMAGE DE FOND GHOSTFACE

const backgroundUpload = document.getElementById("backgroundUpload");
const nomFond = "fond-ghostface";

// CHARGER L'IMAGE DE FOND DEPUIS SUPABASE

async function chargerFond() {

    const { data } = supabaseClient
        .storage
        .from(bucketImages)
        .getPublicUrl(nomFond);

    document.body.style.backgroundImage = `
        linear-gradient(rgba(5,0,12,.55), rgba(5,0,12,.75)),
        url("${data.publicUrl}?t=${Date.now()}")
    `;

    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";
}


// ENREGISTRER UNE NOUVELLE IMAGE DE FOND

backgroundUpload.addEventListener("change", async function() {

    const fichier = backgroundUpload.files[0];

    if (!fichier) return;

    const { data: sessionData } =
        await supabaseClient.auth.getSession();

    if (!sessionData.session) {
        alert("Connecte-toi pour modifier le fond !");
        return;
    }

    if (!fichier.type.startsWith("image/")) {
        alert("Choisis une image valide !");
        return;
    }

    const { error } = await supabaseClient
        .storage
        .from(bucketImages)
        .upload(nomFond, fichier, {
            upsert: true,
            contentType: fichier.type,
            cacheControl: "0"
        });

    if (error) {
        console.error("Erreur image de fond :", error);
        alert("Erreur : " + error.message);
        return;
    }

    await chargerFond();

    alert("Image de fond enregistrée dans Supabase !");
});


// CHARGEMENT AUTOMATIQUE AU DÉMARRAGE

chargerFond();

// CONNEXION ADMIN GHOSTFACE

const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click", async function() {
    const email = document.getElementById("adminEmail").value;
    const password = document.getElementById("adminPassword").value;

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        document.getElementById("loginMessage").textContent =
            "Erreur : " + error.message;
    } else {
        document.getElementById("loginMessage").textContent =
            "Connexion réussie !";
            document.getElementById("loginPanel").classList.remove("active");
settingsPanel.classList.add("active");
    }
});
// DÉCONNEXION ADMIN GHOSTFACE

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async function() {
    await supabaseClient.auth.signOut();

    settingsPanel.classList.remove("active");
    document.getElementById("loginPanel").classList.add("active");
});