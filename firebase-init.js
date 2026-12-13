import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getFirestore, collection, getDocs, doc, updateDoc, addDoc, increment, orderBy, query, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function loadApps() {
  try {
    const snap = await getDocs(query(collection(db, "apps"), orderBy("created", "desc")));
    const list = snap.docs.map(d => {
      const x = d.data();
      return {
        id: d.id,
        name: x.name || "App",
        cat: x.cat || "Apps",
        desc: x.desc || "",
        size: x.size || "",
        rating: x.rating || "5.0",
        downloads: x.downloads || 0,
        icon: x.iconData || x.iconUrl || "",
        file: x.fileUrl || ""
      };
    });
    if (typeof window.setApps === "function") {
      window.setApps(list);
    }
  } catch (err) {
    console.error("Apps load error:", err);
  }
}

window.DS = {
  user() {
    try {
      return JSON.parse(localStorage.getItem("ds_user") || "null");
    } catch (_) {
      return null;
    }
  },
  async reviews(appId) {
    const qSnap = await getDocs(query(collection(db, "apps", appId, "reviews"), orderBy("created", "desc")));
    return qSnap.docs.map(d => {
      const r = d.data();
      return {
        id: d.id,
        name: r.name || "User",
        stars: Number(r.stars) || 5,
        text: r.text || ""
      };
    });
  },
  async addReview(appId, review) {
    const u = window.DS.user();
    if (!u) throw new Error("Not signed in");
    await addDoc(collection(db, "apps", appId, "reviews"), {
      name: u.name || u.email || "User",
      email: u.email || "",
      stars: Number(review.stars) || 5,
      text: String(review.text || "").slice(0, 500),
      created: serverTimestamp()
    });
  },
  async download(appItem) {
    if (!appItem || !appItem.id) return;
    try {
      await updateDoc(doc(db, "apps", appItem.id), {
        downloads: increment(1)
      });
    } catch (err) {
      console.error("Download counter error:", err);
    }
  }
};

loadApps();
