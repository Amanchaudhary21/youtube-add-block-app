# Gmail (Google) login र सबै device मा sync: setup steps

App मा **Sign in with Google** बटन बनिसकेको छ। Login गरेपछि history, favorites र playlists
Firebase (Google को निःशुल्क service) मा save हुन्छन्, र उही Gmail ले अर्को mobile/computer मा
login गर्दा सबै उस्तै देखिन्छ। यसका लागि एक पटक तलका steps गर्नुपर्छ (करिब १० मिनेट, निःशुल्क)।

## Step 1: Firebase project बनाउने
1. <https://console.firebase.google.com> मा आफ्नो Gmail ले जानुहोस्।
2. **Create a project** → नाम `youtube-ad-block-app` → Google Analytics **off** → **Create project**।

## Step 2: Google login खोल्ने
1. बायाँ menu: **Build → Authentication → Get started**।
2. **Sign-in method** tab → **Google** → **Enable** → "Project support email" मा आफ्नो Gmail छान्नुहोस् → **Save**।
3. **Settings** tab → **Authorized domains** → **Add domain** → `amanchaudhary21.github.io` लेखेर **Add**।

## Step 3: Database (Firestore) बनाउने
1. बायाँ menu: **Build → Firestore Database → Create database**।
2. Location: आफ्नो नजिकको (जस्तै `asia-south1`) → **Production mode** → **Create**।
3. **Rules** tab खोल्नुहोस्, भित्र भएको सबै मेटाएर यो project को [`firestore.rules`](firestore.rules) फाइलको सबै text paste गर्नुहोस् → **Publish**।
   (यसले गर्दा हरेक मान्छेले आफ्नो data मात्र हेर्न/लेख्न सक्छ।)

## Step 4: Web app का settings copy गर्ने
1. माथि बायाँ ⚙️ **Project settings** → तल **Your apps** → **</>** (Web) icon।
2. App nickname: `youtube-ad-block-app` → **Register app**।
3. देखिने `firebaseConfig` बाट यी ४ वटा value copy गर्नुहोस्:
   `apiKey`, `authDomain`, `projectId`, `appId`

यी value हरू गोप्य होइनन् (Firebase ले browser मा पठाउने नै value हुन्), त्यसैले Claude लाई chat मा पठाउन मिल्छ।

## Step 5: GitHub मा राख्ने (दुई मध्ये एउटा)
- **सजिलो:** ४ वटा value Claude लाई पठाउनुहोस्, Claude ले project मा राखेर deploy गर्छ।
- **आफैं:** GitHub repo → **Settings → Secrets and variables → Actions → Variables** tab →
  **New repository variable** थिचेर यी ४ वटा बनाउनुहोस्:

  | Name | Value |
  |---|---|
  | `VITE_FIREBASE_API_KEY` | apiKey |
  | `VITE_FIREBASE_AUTH_DOMAIN` | authDomain |
  | `VITE_FIREBASE_PROJECT_ID` | projectId |
  | `VITE_FIREBASE_APP_ID` | appId |

  त्यसपछि **Actions → Deploy to GitHub Pages → Run workflow** थिच्नुहोस्।

## Step 6: प्रयोग गर्ने
1. Website खोल्नुहोस् → बायाँ तल (mobile मा **Settings** मा) **Sign in with Google** थिच्नुहोस्।
2. आफ्नो Gmail छान्नुहोस्। "Synced on all devices" देखिन्छ।
3. अर्को mobile मा पनि उही website खोलेर उही Gmail ले login गर्नुहोस्। उही history, favorites र playlists देखिन्छ।

**ध्यान दिनुहोस्:** पहिलो पटक login गर्दा यो device मा पहिलेदेखि भएको history र cloud को history मिसाइन्छ (केही हराउँदैन)।
YouTube API key भने हरेक device मा छुट्टै राख्नुपर्छ, sync हुँदैन (सुरक्षाका लागि)।
