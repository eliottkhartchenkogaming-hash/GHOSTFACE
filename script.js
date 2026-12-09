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
// COMPTEUR DE VISITES GLOBAL GHOSTFACE

async function compterVisite() {

    const { data, error } = await supabaseClient
        .rpc("increment_ghostface_visits");

    if (error) {
        console.error("Erreur compteur de visites :", error);
        return;
    }

    document.getElementById("visits").textContent = data;
}

compterVisite();


// OUVERTURE DU PANNEAU DE CONFIGURATION

const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");

settingsBtn.addEventListener("click", async function() {
    const { data } = await supabaseClient.auth.getSession();

    if (data.session) {
        settingsPanel.classList.toggle("active");
        document.getElementById("loginPanel").classList.remove("active");
        chargerStatistiquesPrivees();
        chargerReponsesVisiteurs();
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

    afficherNotification("Liens enregistrés avec succès !", "💜");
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

document.getElementById("saveProfile").addEventListener("click", async function() {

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

    afficherNotification("Profil mis à jour avec succès !", "👤");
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

// CHARGEMENT DES STATISTIQUES PRIVÉES

async function chargerStatistiquesPrivees() {

    const { data: sessionData } =
        await supabaseClient.auth.getSession();

    if (!sessionData.session) return;

    const { data, error } = await supabaseClient
        .rpc("get_ghostface_private_stats");

    if (error) {
        console.error("Erreur statistiques :", error);
        return;
    }

    document.getElementById("visitsToday").textContent =
        data[0].visits_today;

    document.getElementById("visitsWeek").textContent =
        data[0].visits_week;
}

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
        afficherNotification("Connexion réussie ! Bienvenue !", "🔓");
            document.getElementById("loginPanel").classList.remove("active");
settingsPanel.classList.add("active");
chargerStatistiquesPrivees();
    }
});
// DÉCONNEXION ADMIN GHOSTFACE

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async function() {
    await supabaseClient.auth.signOut();

    settingsPanel.classList.remove("active");
    document.getElementById("loginPanel").classList.add("active");
});
// POP-UP PREMIERE VISITE GHOSTFACE

const ghostQuestion = document.getElementById("ghostQuestion");

if (!localStorage.getItem("ghostface_question_vue")) {
    ghostQuestion.classList.add("active");
}
// ENVOI DES REPONSES GHOSTFACE

document.getElementById("sendGhostAnswer").addEventListener("click", async function() {

    const answerInput = document.getElementById("ghostAnswer");
    const message = document.getElementById("ghostAnswerMessage");
    const answer = answerInput.value.trim();

    if (!answer) {
        message.textContent = "Écris d'abord ton film préféré !";
        return;
    }

    this.disabled = true;
    message.textContent = "Envoi en cours...";

    const { error } = await supabaseClient
        .from("ghostface_answers")
        .insert([{ answer: answer }]);

    if (error) {
        console.error(error);
        message.textContent = "Erreur lors de l'envoi. Réessaie.";
        this.disabled = false;
        return;
    }

    localStorage.setItem("ghostface_question_vue", "true");

    afficherNotification("Merci pour ta réponse !", "💀");

    setTimeout(function() {
        document.getElementById("ghostQuestion").classList.remove("active");
    }, 1500);
});
// CHARGEMENT DES REPONSES DES VISITEURS

async function chargerReponsesVisiteurs() {

    const zoneReponses = document.getElementById("visitorAnswers");

    const { data: sessionData } =
        await supabaseClient.auth.getSession();

    if (!sessionData.session) {
        zoneReponses.textContent = "Accès réservé à l'administrateur.";
        return;
    }

    const { data, error } = await supabaseClient
        .from("ghostface_answers")
        .select("id, answer, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erreur réponses :", error);
        zoneReponses.textContent = "Impossible de charger les réponses.";
        return;
    }

    zoneReponses.innerHTML = "";

    if (data.length === 0) {
        zoneReponses.textContent = "Aucune réponse pour le moment.";
        return;
    }

    data.forEach(function(reponse) {

        const bloc = document.createElement("div");
        bloc.className = "visitor-answer";

        const film = document.createElement("strong");
        film.textContent = reponse.answer;

        const date = document.createElement("small");
        date.textContent = new Date(reponse.created_at)
            .toLocaleString("fr-FR");

        bloc.appendChild(film);
        bloc.appendChild(date);

        // BOUTON SUPPRIMER

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🔪🩸 SUPPRIMER";
        deleteBtn.className = "delete-answer";

        deleteBtn.addEventListener("click", async function() {

            const confirmation = confirm(
                "Veux-tu vraiment supprimer cette réponse ?"
            );

            if (!confirmation) return;

            const { error } = await supabaseClient
                .from("ghostface_answers")
                .delete()
                .eq("id", reponse.id);

            if (error) {
                alert("Erreur lors de la suppression.");
                console.error(error);
                return;
            }

            chargerReponsesVisiteurs();
        });

        bloc.appendChild(deleteBtn);
        zoneReponses.appendChild(bloc);

    });
}


// BOUTON ACTUALISER LES REPONSES

document.getElementById("refreshAnswers").addEventListener("click", function() {
    chargerReponsesVisiteurs();
});
// CURSEUR PERSONNALISÉ GHOSTFACE

const ghostCursor = document.getElementById("ghostCursor");

document.addEventListener("mousemove", function(e) {

    ghostCursor.style.left = e.clientX + "px";
    ghostCursor.style.top = e.clientY + "px";

    // CREATION DES GOUTTES DE SANG

    const drop = document.createElement("div");

    drop.className = "blood-drop";

    drop.style.left = e.clientX + "px";
    drop.style.top = e.clientY + "px";

    document.body.appendChild(drop);

    // SUPPRESSION APRES ANIMATION

    setTimeout(function() {
        drop.remove();
    }, 700);

});
// ECLABOUSSURE DE SANG AU CLIC

document.addEventListener("click", function(e) {

    const splash = document.createElement("div");

    splash.className = "blood-splash";

    splash.style.left = e.clientX + "px";
    splash.style.top = e.clientY + "px";

    document.body.appendChild(splash);

    setTimeout(function() {
        splash.remove();
    }, 600);

});
// FLASH ROUGE ET TREMBLEMENT AU CLIC

document.addEventListener("click", function() {

    const flash = document.getElementById("bloodFlash");

    // FLASH ROUGE
    flash.classList.remove("active");

    void flash.offsetWidth;

    flash.classList.add("active");

    // TREMBLEMENT DE L'ECRAN
    document.body.classList.remove("screen-shake");

    void document.body.offsetWidth;

    document.body.classList.add("screen-shake");

    setTimeout(function() {
        document.body.classList.remove("screen-shake");
    }, 250);

});
// NOTIFICATIONS GHOSTFACE MULTIPLES

function afficherNotification(message, icone = "💀") {

    const conteneur = document.getElementById("ghostNotifications");

    const notification = document.createElement("div");
    notification.className = "ghost-notification";

    const symbole = document.createElement("span");
    symbole.className = "ghost-notification-icon";
    symbole.textContent = icone;

    const texte = document.createElement("span");
    texte.textContent = message;

    notification.appendChild(symbole);
    notification.appendChild(texte);

    conteneur.appendChild(notification);

    // DISPARITION AUTOMATIQUE

    setTimeout(function() {

        notification.classList.add("hide");

        setTimeout(function() {
            notification.remove();
        }, 400);

    }, 3500);
}