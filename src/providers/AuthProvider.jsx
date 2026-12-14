import { createContext, useEffect, useState } from 'react'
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

  const createUser = (email, password) => {
    setLoading(true)
    return createUserWithEmailAndPassword(auth, email, password)
  }

  const signIn = (email, password) => {
    setLoading(true)
    return signInWithEmailAndPassword(auth, email, password)
  }

  const signInWithGoogle = () => {
    setLoading(true)
    return signInWithPopup(auth, googleProvider)
  }

  const resetPassword = email => {
    setLoading(true)
    return sendPasswordResetEmail(auth, email)
  }

  const logOut = async () => {
    setLoading(true)
    return signOut(auth)
  }

  const updateUserProfile = (name, photo) => {
    return updateProfile(auth.currentUser, {
      displayName: name,
      photoURL: photo,
    })
  }
  const saveUser = async user => {
    const userInfo = {
      name: user?.displayName,
      email: user?.email,
      role: 'user',
      status: 'unblocked',
      img: user?.photoURL || '',
    }
    const { data } = await axios.put(`${import.meta.env.VITE_API_URL}/user`, userInfo)
    return data
  }
  // onAuthStateChange
  useEffect(() => {
    let active = true
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      if (!active) return
      setUser(currentUser)
      if (currentUser) {
        try {
          // Make sure the user row exists on the server BEFORE minting a token,
          // so protected requests (which load that row) never 401 right after login.
          await saveUser(currentUser)
          const { data } = await axiosCommon.post('/jwt', { email: currentUser?.email })
          if (active && data.token) {
            localStorage.setItem('access-token', data.token)
          }
        } catch (err) {
          // Never leave the app stuck on the loading spinner.
          localStorage.removeItem('access-token')
        } finally {
          if (active) setLoading(false)
        }
      } else {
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