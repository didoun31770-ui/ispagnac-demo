import {app} from "./firebase-config.js";
import * as sdk from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import {invitationApi} from "./family-invitations-core.mjs?v=1";
export const invitations=invitationApi(sdk.getFirestore(app),sdk);
