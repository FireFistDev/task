import express from 'express'
import jwt from 'jsonwebtoken'

const app = express()
app.use(express.json())

const credintials = [{
    name: 'akaki',
    email: 'akaki@gmail.com',
    password: "password"
}]

app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body
        const user = credintials.find(elem => elem.email === email)
        if (!user) return res.status(404).json({ error: 'user not found' })
        if (password !== user.password) return res.status(401).json({ error: 'incorrect password' })
        const token = jwt.sign({ data: { email } }, 'secret', { expiresIn: 60 * 60 })
        res.json({ token })
    } catch (err) {
        res.status(500).json({ error: 'internal server error' })
    }
})

app.use(async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader) return res.status(401).json({ error: 'authorization header missing' })
        const token = authHeader.split(' ')[1]
        if (!token) return res.status(401).json({ error: 'token missing' })
        const verifyToken = jwt.verify(token, 'secret')
        req.user = verifyToken
        next()
    } catch (err) {
        return res.status(401).json({ error: 'invalid or expired token' })
    }
})

app.get('/profile', async (req, res) => {
    try {
        const user = credintials.find(elem => elem.email === req.user.data.email)
        if (!user) return res.status(404).json({ error: 'user not found' })
        res.json({ message: user.name })
    } catch (err) {
        res.status(500).json({ error: 'internal server error' })
    }
})

app.listen(3000, () => {
    console.log('server started')
})
