import { User } from 'firebase/auth';
import { db } from './firebase';
import { doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp } from 'firebase/firestore';

export interface AdminCheckResult {
  isAdmin: boolean;
  role: 'admin' | 'editor' | 'leads_manager' | 'viewer' | 'none';
  displayName: string;
}

export const PRIMARY_BOOTSTRAP_ADMIN_EMAILS = [
  'pixelblaze77@gmail.com',
  'abdallhhussein91@gmail.com',
];

/**
 * Checks if a given Firebase user is authorized to access the Admin Dashboard.
 * Roles and Admin status are retrieved strictly and dynamically from Firestore.
 */
export async function checkUserAdminStatus(user: User | null): Promise<AdminCheckResult> {
  if (!user) {
    return { isAdmin: false, role: 'none', displayName: '' };
  }

  const userEmail = (user.email || '').toLowerCase().trim();
  const userDisplayName = (user.displayName || '').trim();

  // 0. Primary Administrator fast-path bypass & sync
  if (PRIMARY_BOOTSTRAP_ADMIN_EMAILS.includes(userEmail)) {
    try {
      await setDoc(
        doc(db, 'team_members', user.uid),
        {
          id: user.uid,
          name: userDisplayName || 'Admin',
          emailOrUser: userEmail,
          role: 'admin',
          permissions: ['all_access', 'manage_team', 'manage_services', 'manage_leads', 'manage_settings'],
          status: 'active',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      // non-blocking
    }
    return {
      isAdmin: true,
      role: 'admin',
      displayName: userDisplayName || userEmail || 'Admin',
    };
  }

  // 1. Check token custom claims if present in Firebase Auth token
  try {
    const idTokenResult = await user.getIdTokenResult(true);
    const tokenRole = idTokenResult.claims.role as string | undefined;
    if (tokenRole === 'admin' || tokenRole === 'editor' || tokenRole === 'leads_manager') {
      return {
        isAdmin: true,
        role: tokenRole as any,
        displayName: userDisplayName || userEmail || 'Staff',
      };
    }
  } catch (err) {
    console.warn('Could not read token claims:', err);
  }

  // 2. Query Firestore team_members collection by UID
  try {
    const memberDocRef = doc(db, 'team_members', user.uid);
    const memberSnap = await getDoc(memberDocRef);
    if (memberSnap.exists()) {
      const data = memberSnap.data();
      const status = data.status || 'active';
      const role = data.role as 'admin' | 'editor' | 'leads_manager' | 'viewer';
      if (status === 'active' && (role === 'admin' || role === 'editor' || role === 'leads_manager')) {
        return {
          isAdmin: true,
          role,
          displayName: data.name || userDisplayName || userEmail || 'Staff',
        };
      } else if (status === 'active' && role === 'viewer') {
        return {
          isAdmin: false,
          role: 'viewer',
          displayName: data.name || userDisplayName || userEmail || 'Viewer',
        };
      }
    }
  } catch (err) {
    console.warn('Could not check team_members document by UID:', err);
  }

  // 3. Query Firestore users collection by UID
  try {
    const userDocRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userDocRef);
    if (userSnap.exists()) {
      const userData = userSnap.data();
      const userRole = userData.role;
      const userStatus = userData.status || 'active';
      if (userStatus === 'active' && (userRole === 'admin' || userRole === 'editor' || userRole === 'leads_manager')) {
        return {
          isAdmin: true,
          role: userRole,
          displayName: userData.name || userDisplayName || userEmail || 'Staff',
        };
      }
    }
  } catch (err) {
    console.warn('Could not check users collection by UID:', err);
  }

  // 3. Query Firestore team_members collection by emailOrUser
  if (userEmail) {
    try {
      const q = query(
        collection(db, 'team_members'),
        where('emailOrUser', '==', userEmail)
      );
      const querySnap = await getDocs(q);
      if (!querySnap.empty) {
        const matched = querySnap.docs[0].data();
        const status = matched.status || 'active';
        const role = matched.role as 'admin' | 'editor' | 'leads_manager' | 'viewer';
        if (status === 'active' && (role === 'admin' || role === 'editor' || role === 'leads_manager')) {
          // Link this UID in Firestore for faster future lookups
          try {
            await setDoc(doc(db, 'team_members', user.uid), {
              ...matched,
              id: user.uid,
              name: matched.name || userDisplayName || userEmail,
              emailOrUser: userEmail,
              updatedAt: serverTimestamp(),
            }, { merge: true });
          } catch (e) {
            // non-blocking
          }

          return {
            isAdmin: true,
            role,
            displayName: matched.name || userDisplayName || userEmail || 'Staff',
          };
        }
      }
    } catch (err) {
      console.warn('Could not query team_members by email:', err);
    }
  }

  // 4. Primary Bootstrap Administrator Initialization:
  // If the user's email matches any bootstrap admin, provision them in Firestore team_members collection
  if (PRIMARY_BOOTSTRAP_ADMIN_EMAILS.includes(userEmail)) {
    try {
      const adminRecord = {
        id: user.uid,
        name: userDisplayName || 'Admin',
        emailOrUser: userEmail,
        role: 'admin' as const,
        permissions: ['all_access', 'manage_team', 'manage_services', 'manage_leads', 'manage_settings'],
        status: 'active' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'team_members', user.uid), adminRecord, { merge: true });
      return {
        isAdmin: true,
        role: 'admin',
        displayName: adminRecord.name,
      };
    } catch (bootstrapErr) {
      console.warn('Primary bootstrap assignment warning:', bootstrapErr);
    }
  }

  // Regular user (not an admin or staff role in Firestore)
  return {
    isAdmin: false,
    role: 'none',
    displayName: userDisplayName || userEmail || 'User',
  };
}
