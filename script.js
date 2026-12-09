
// ================================================
// GHOSTFACE - CONNEXION SUPABASE
// ================================================

const SUPABASE_URL = "https://micjwbteaztmbfvmxgqv.supabase.co";
const SUPABASE_KEY = "sb_publishable_B6zZV1KAGhyWnQux4oldvg_jBwodryQ";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Connexion Supabase prête !");

const bucketImages = "ghostface-images";
const nomPhoto = "profil-image";
const nomFond = "fond-ghostface";


// ================================================
// OUTILS GENERAUX
// ================================================

function afficherNotification(message, icone = "💀") {
    const conteneur = document.getElementById("ghostNotifications");

    if (!conteneur) {
        console.warn("Conteneur des notifications introuvable.");
        return;
    }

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

    setTimeout(function() {
        notification.classList.add("hide");

        setTimeout(function() {
            notification.remove();
        }, 400);

    }, 3500);
}


async function estConnecte() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Erreur de session :", error);
        return false;
    }

    return Boolean(data.session);
}


// ================================================
// COMPTEUR DE VISITES GLOBAL
// ================================================

async function compterVisite() {
    const zoneVisites = document.getElementById("visits");

    if (!zoneVisites) return;

    const { data, error } = await supabaseClient
        .rpc("increment_ghostface_visits");

    if (error) {
        console.error("Erreur compteur de visites :", error);
        return;
    }

    zoneVisites.textContent = data;
}

compterVisite();


// ================================================
// CHARGEMENT DES LIENS
// ================================================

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

    document.getElementById("discordUrl").value =
        data.discord_url || "";

    document.getElementById("tiktokUrl").value =
        data.tiktok_url || "";

    document.getElementById("instagramUrl").value =
        data.instagram_url || "";

    document.getElementById("youtubeUrl").value =
        data.youtube_url || "";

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


// ================================================
// ENREGISTREMENT DES LIENS
// ================================================

document.getElementById("saveSettings").addEventListener("click", async function() {
    if (!(await estConnecte())) {
        document.getElementById("saveMessage").textContent =
            "Connecte-toi d'abord !";
        return;
    }

    const liens = {
        discord: document.getElementById("discordUrl").value.trim(),
        tiktok: document.getElementById("tiktokUrl").value.trim(),
        instagram: document.getElementById("instagramUrl").value.trim(),
        youtube: document.getElementById("youtubeUrl").value.trim()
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
        console.error("Erreur sauvegarde des liens :", error);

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


// ================================================
// PHOTO DE PROFIL
// ================================================

const profileUpload = document.getElementById("profileUpload");
const profileImage = document.querySelector(".profile img");


async function chargerPhotoProfil() {
    if (!profileImage) return;

    const { data } = supabaseClient
        .storage
        .from(bucketImages)
        .getPublicUrl(nomPhoto);

    profileImage.src = data.publicUrl + "?t=" + Date.now();
}


profileUpload.addEventListener("change", async function() {
    const fichier = profileUpload.files[0];

    if (!fichier) return;

    if (!(await estConnecte())) {
        alert("Connecte-toi pour modifier la photo !");
        profileUpload.value = "";
        return;
    }

    if (!fichier.type.startsWith("image/")) {
        alert("Choisis un fichier image valide !");
        profileUpload.value = "";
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
        console.error("Erreur photo de profil :", error);
        alert("Erreur : " + error.message);
        return;
    }

    await chargerPhotoProfil();

    afficherNotification("Photo de profil mise à jour !", "📸");
    profileUpload.value = "";
});

chargerPhotoProfil();


// ================================================
// CHARGEMENT DU PROFIL
// ================================================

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


// ================================================
// MODIFICATION DU NOM ET DE LA DESCRIPTION
// ================================================

document.getElementById("saveProfile").addEventListener("click", async function() {
    if (!(await estConnecte())) {
        document.getElementById("saveMessage").textContent =
            "Connecte-toi d'abord !";
        return;
    }

    const nom = document.getElementById("profileName").value.trim();
    const description =
        document.getElementById("profileDescription").value.trim();

    const { error } = await supabaseClient
        .from("ghostface_settings")
        .update({
            profile_name: nom,
            profile_description: description
        })
        .eq("id", 1);

    if (error) {
        console.error("Erreur sauvegarde du profil :", error);

        document.getElementById("saveMessage").textContent =
            "Erreur : " + error.message;

        return;
    }

    document.querySelector(".profile h1").textContent =
        nom || "GHOSTFACE";

    document.querySelector(".profile p").textContent =
        description || "Bienvenue dans mon univers.";

    afficherNotification("Profil mis à jour avec succès !", "👤");
});


// ================================================
// IMAGE DE FOND
// ================================================

const backgroundUpload = document.getElementById("backgroundUpload");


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
    document.body.style.backgroundRepeat = "no-repeat";
}


backgroundUpload.addEventListener("change", async function() {
    const fichier = backgroundUpload.files[0];

    if (!fichier) return;

    if (!(await estConnecte())) {
        alert("Connecte-toi pour modifier le fond !");
        backgroundUpload.value = "";
        return;
    }

    if (!fichier.type.startsWith("image/")) {
        alert("Choisis une image valide !");
        backgroundUpload.value = "";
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

    afficherNotification("Image de fond enregistrée !", "🌌");
    backgroundUpload.value = "";
});

chargerFond();


// ================================================
// STATISTIQUES PRIVEES
// ================================================

async function chargerStatistiquesPrivees() {
    if (!(await estConnecte())) return;

    const { data, error } = await supabaseClient
        .rpc("get_ghostface_private_stats");

    if (error) {
        console.error("Erreur statistiques :", error);
        return;
    }

    if (!data || data.length === 0) {
        console.warn("Aucune statistique reçue.");
        return;
    }

    document.getElementById("visitsToday").textContent =
        data[0].visits_today ?? 0;

    document.getElementById("visitsWeek").textContent =
        data[0].visits_week ?? 0;
}


// ================================================
// OUVERTURE DU PANNEAU DE CONFIGURATION
// ================================================

const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const loginPanel = document.getElementById("loginPanel");


settingsBtn.addEventListener("click", async function() {
    if (await estConnecte()) {
        settingsPanel.classList.toggle("active");
        loginPanel.classList.remove("active");

        if (settingsPanel.classList.contains("active")) {
            chargerStatistiquesPrivees();
            chargerReponsesVisiteurs();
        }
    } else {
        settingsPanel.classList.remove("active");
        loginPanel.classList.add("active");
    }
});


// ================================================
// CONNEXION ADMINISTRATEUR
// ================================================

const loginBtn = document.getElementById("loginBtn");


loginBtn.addEventListener("click", async function() {
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        document.getElementById("loginMessage").textContent =
            "Erreur : " + error.message;

        return;
    }

    document.getElementById("loginMessage").textContent = "";

    loginPanel.classList.remove("active");
    settingsPanel.classList.add("active");

    afficherNotification("Connexion réussie ! Bienvenue !", "🔓");

    chargerStatistiquesPrivees();
    chargerReponsesVisiteurs();
});


// ================================================
// DECONNEXION ADMINISTRATEUR
// ================================================

const logoutBtn = document.getElementById("logoutBtn");


logoutBtn.addEventListener("click", async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Erreur déconnexion :", error);
        afficherNotification("Erreur lors de la déconnexion.", "⚠️");
        return;
    }

    settingsPanel.classList.remove("active");
    loginPanel.classList.remove("active");

    afficherNotification("Déconnexion réussie !", "🔒");
});


// ================================================
// POP-UP PREMIERE VISITE
// ================================================

const ghostQuestion = document.getElementById("ghostQuestion");

if (!localStorage.getItem("ghostface_question_vue")) {
    ghostQuestion.classList.add("active");
}


// ================================================
// ENVOI DES REPONSES DES VISITEURS
// ================================================

document.getElementById("sendGhostAnswer").addEventListener("click", async function() {
    const answerInput = document.getElementById("ghostAnswer");
    const message = document.getElementById("ghostAnswerMessage");
    const answer = answerInput.value.trim();

    if (!answer) {
        message.textContent =
            "Écris d'abord ton film préféré !";
        return;
    }

    if (answer.length > 300) {
        message.textContent =
            "Ta réponse ne doit pas dépasser 300 caractères.";
        return;
    }

    this.disabled = true;
    message.textContent = "Envoi en cours...";

    const { error } = await supabaseClient
        .from("ghostface_answers")
        .insert([{ answer: answer }]);

    if (error) {
        console.error("Erreur envoi réponse :", error);

        message.textContent =
            "Erreur lors de l'envoi. Réessaie.";

        this.disabled = false;
        return;
    }

    localStorage.setItem("ghostface_question_vue", "true");

    afficherNotification("Merci pour ta réponse !", "💀");

    setTimeout(function() {
        ghostQuestion.classList.remove("active");
        this.disabled = false;
    }.bind(this), 1500);
});


// ================================================
// CHARGEMENT DES REPONSES DES VISITEURS
// ================================================

async function chargerReponsesVisiteurs() {
    const zoneReponses = document.getElementById("visitorAnswers");

    if (!(await estConnecte())) {
        zoneReponses.textContent =
            "Accès réservé à l'administrateur.";
        return;
    }

    const { data, error } = await supabaseClient
        .from("ghostface_answers")
        .select("id, answer, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erreur réponses :", error);

        zoneReponses.textContent =
            "Impossible de charger les réponses.";

        return;
    }

    zoneReponses.innerHTML = "";

    if (!data || data.length === 0) {
        zoneReponses.textContent =
            "Aucune réponse pour le moment.";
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
                console.error("Erreur suppression :", error);
                alert("Erreur lors de la suppression.");
                return;
            }

            afficherNotification("Réponse supprimée !", "🗑️");
            chargerReponsesVisiteurs();
        });

        bloc.appendChild(film);
        bloc.appendChild(date);
        bloc.appendChild(deleteBtn);

        zoneReponses.appendChild(bloc);
    });
}


// ================================================
// BOUTON ACTUALISER LES REPONSES
// ================================================

document.getElementById("refreshAnswers").addEventListener("click", function() {
    chargerReponsesVisiteurs();
});


// ================================================
// CURSEUR PERSONNALISE GHOSTFACE
// ================================================

const ghostCursor = document.getElementById("ghostCursor");

let derniereGoutte = 0;

document.addEventListener("mousemove", function(e) {
    if (!ghostCursor) return;

    ghostCursor.style.left = e.clientX + "px";
    ghostCursor.style.top = e.clientY + "px";

    // Limite le nombre de gouttes pour garder le site fluide.
    const maintenant = Date.now();

    if (maintenant - derniereGoutte < 45) return;

    derniereGoutte = maintenant;

    const drop = document.createElement("div");
    drop.className = "blood-drop";

    drop.style.left = e.clientX + "px";
    drop.style.top = e.clientY + "px";

    document.body.appendChild(drop);

    setTimeout(function() {
        drop.remove();
    }, 700);
});


// ================================================
// ECLABOUSSURE DE SANG AU CLIC
// ================================================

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


// ================================================
// FLASH ROUGE ET TREMBLEMENT AU CLIC
// ================================================

document.addEventListener("click", function() {
    const flash = document.getElementById("bloodFlash");

    if (flash) {
        flash.classList.remove("active");

        void flash.offsetWidth;

        flash.classList.add("active");
    }

    // On fait trembler uniquement le contenu principal.
    // Cela évite de déplacer les éléments fixes de la page.
    const contenu = document.querySelector(".container");

    if (contenu && contenu.animate) {
        contenu.animate(
            [
                { transform: "translate(0, 0)" },
                { transform: "translate(-4px, 2px)" },
                { transform: "translate(4px, -2px)" },
                { transform: "translate(-3px, -2px)" },
                { transform: "translate(3px, 2px)" },
                { transform: "translate(0, 0)" }
            ],
            {
                duration: 250,
                easing: "ease"
            }
        );
    }
});


// ================================================
// FIN DU SCRIPT GHOSTFACE
// ================================================

console.log("Tous les systèmes GHOSTFACE sont initialisés. 💀");
