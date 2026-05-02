import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3000

// Middleware
app.use(cors())
app.use(express.json())

// Store OTP data (in memory - use database in production)
const otpStore = new Map()

// Utility function to generate random OTP
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Utility function to send OTP (mock - replace with actual SMS service)
async function sendOtpToPhone(phoneNumber, otp) {
  console.log(`📱 Sending OTP to ${phoneNumber}: ${otp}`)
  // In production, use Twilio, AWS SNS, or other SMS service
  // For demo, we just log it
  return true
}

// Utility function to send membership message
async function sendMembershipMessage(phoneNumber, name = 'สมาชิก') {
  const message = `ยินดีต้อนรับสู่สมาชิก! 🎉\n\nเบอร์: ${phoneNumber}\nสถานะ: ยืนยันแล้ว ✓\n\nขอบคุณที่เป็นสมาชิกของเรา!`
  console.log(`\n✉️  MEMBERSHIP MESSAGE SENT`)
  console.log(`────────────────────────────`)
  console.log(`ถึง: ${phoneNumber}`)
  console.log(`────────────────────────────`)
  console.log(message)
  console.log(`────────────────────────────\n`)
  return true
}

// API: Send OTP
app.post('/api/send-otp', async (req, res) => {
  try {
    const { phoneNumber } = req.body

    // Validate phone number
    if (!phoneNumber) {
      return res.status(400).json({ message: 'เบอร์โทรศัพท์ไม่ถูกต้อง' })
    }

    const phoneRegex = /^(\+66|66|0)[0-9]{9}$/
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({ message: 'เบอร์โทรศัพท์ไม่ถูกต้อง' })
    }

    // Generate OTP
    const otp = generateOtp()

    // Store OTP with expiration (5 minutes)
    const expiresAt = Date.now() + 5 * 60 * 1000
    otpStore.set(phoneNumber, {
      otp,
      expiresAt,
      attempts: 0,
    })

    // Send OTP (mock)
    await sendOtpToPhone(phoneNumber, otp)

    return res.json({
      success: true,
      message: `✓ ส่ง OTP ไปยัง ${phoneNumber} แล้ว`,
      // For demo only - remove in production
      demo_otp: otp,
    })
  } catch (error) {
    console.error('Error:', error)
    return res.status(500).json({ message: 'เกิดข้อผิดพลาด' })
  }
})

// API: Verify OTP
app.post('/api/verify-otp', async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body

    if (!phoneNumber || !otp) {
      return res.status(400).json({ message: 'เบอร์โทรศัพท์หรือ OTP ไม่ถูกต้อง' })
    }

    // Check if OTP exists
    const storedOtp = otpStore.get(phoneNumber)
    if (!storedOtp) {
      return res.status(400).json({ message: 'ไม่พบ OTP สำหรับเบอร์นี้ กรุณาส่ง OTP ใหม่' })
    }

    // Check expiration
    if (Date.now() > storedOtp.expiresAt) {
      otpStore.delete(phoneNumber)
      return res.status(400).json({ message: 'OTP หมดอายุแล้ว กรุณาส่ง OTP ใหม่' })
    }

    // Check max attempts
    if (storedOtp.attempts >= 3) {
      otpStore.delete(phoneNumber)
      return res.status(400).json({ message: 'พยายามเกินจำนวนครั้ง กรุณาส่ง OTP ใหม่' })
    }

    // Verify OTP
    if (storedOtp.otp !== otp) {
      storedOtp.attempts += 1
      return res.status(400).json({
        message: `OTP ไม่ถูกต้อง (พยายาม ${storedOtp.attempts}/3)`,
      })
    }

    // OTP verified successfully
    otpStore.delete(phoneNumber)

    // Send membership welcome message
    await sendMembershipMessage(phoneNumber)

    console.log(`✅ OTP verified for ${phoneNumber}`)

    return res.json({
      success: true,
      message: '✓ ยืนยัน OTP สำเร็จ',
      phoneNumber: phoneNumber,
      verified: true,
      membership: {
        status: 'active',
        joinedAt: new Date().toISOString(),
        message: 'ยินดีต้อนรับสู่สมาชิก! 🎉',
      },
    })
  } catch (error) {
    console.error('Error:', error)
    return res.status(500).json({ message: 'เกิดข้อผิดพลาด' })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'OTP Server is running' })
})

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🔐 OTP Server is running on port ${PORT}   ║
║   http://localhost:${PORT}            ║
╚════════════════════════════════════════╝
  `)
  console.log(`📝 For development, use: npm run dev`)
  console.log(`🔗 CORS enabled for frontend on http://localhost:5173`)
})
