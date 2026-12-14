import { createContext, useEffect, useRef, useState } from 'react'
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { app } from '../firebase/firebase.config'
import axios from 'axios'
import useAxiosCommon from '../hooks/useAxiosCommon'
export const AuthContext = createContext(null)
const auth = getAuth(app)
const googleProvider = new GoogleAuthProvider()

// eslint-disable-next-line react/prop-types
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const axiosCommon = useAxiosCommon()
  const [loading, setLoading] = useState(true)
  // Firebase mutates currentUser in place on profile updates, so React sees no
  // change. Bumping this re-renders every consumer with the fresh name/photo.
  const [, setProfileVersion] = useState(0)

  // Server session (user row + JWT) per Firebase uid. Shared by the auth
  // listener and the sign-in helpers so a redirect only happens AFTER the
  // token exists — otherwise the first protected request 401s and logs out.
  const sessions = useRef(new Map())
  const ensureSession = fbUser => {
    if (!fbUser) return Promise.resolve()
    const uid = fbUser.uid
    if (!sessions.current.has(uid)) {
      const p = (async () => {
        try {
          await saveUser(fbUser)
          const { data } = await axiosCommon.post('/jwt', { idToken: await fbUser.getIdToken() }, { timeout: 10000 })
          if (data?.token) localStorage.setItem('access-token', data.token)
        } catch {
          localStorage.removeItem('access-token')
          sessions.current.delete(uid) // allow a retry next time
        }
      })()
      sessions.current.set(uid, p)
    }
    return sessions.current.get(uid)
  }

  const createUser = async (email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await ensureSession(cred.user)
    return cred
  }

  const signIn = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    await ensureSession(cred.user)
    return cred
  }

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider)
    await ensureSession(cred.user)
    return cred
  }

  const resetPassword = email => {
    setLoading(true)
    return sendPasswordResetEmail(auth, email)
  }

  const logOut = async () => {
    setLoading(true)
    return signOut(auth)
  }

  const updateUserProfile = async (name, photo) => {
    await updateProfile(auth.currentUser, {
      displayName: name,
      photoURL: photo,
    })
    setProfileVersion(v => v + 1)
  }
  const saveUser = async user => {
    const userInfo = {
      name: user?.displayName,
      email: user?.email,
      role: 'user',
      status: 'unblocked',
      img: user?.photoURL || '',
    }
    const idToken = await user.getIdToken()
    const { data } = await axios.put(`${import.meta.env.VITE_API_URL}/user`, { ...userInfo, idToken }, { timeout: 10000 })
    return data
  }
  // onAuthStateChange
  useEffect(() => {
    let active = true
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      if (!active) return
      setUser(currentUser)
      if (currentUser) {
        await ensureSession(currentUser)
        if (active) setLoading(false)
      } else {
        sessions.current.clear()
        localStorage.removeItem('access-token')
        if (active) setLoading(false)
      }
    })
    return () => {
      active = false
      return unsubscribe()
    }
    // axiosCommon is a stable module-level instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const authInfo = {
    user,
    loading,
    setLoading,
    createUser,
    signIn,
    signInWithGoogle,
    resetPassword,
    logOut,
    updateUserProfile,
  }

  return (
    <AuthContext.Provider value={authInfo}>{children}</AuthContext.Provider>
  )
}
export default AuthProvider