import { useState } from 'react'
import './App.css'

function App() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState('request') // 'request' | 'verify' | 'success'
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [membershipData, setMembershipData] = useState(null)

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!phoneNumber.trim()) {
      setError('กรุณาใส่เบอร์โทรศัพท์')
      return
    }

    // ตรวจสอบรูปแบบเบอร์ (Thailand format)
    const phoneRegex = /^(\+66|66|0)[0-9]{9}$/
    if (!phoneRegex.test(phoneNumber.replace(/\s/g, ''))) {
      setError('เบอร์โทรศัพท์ไม่ถูกต้อง (เช่น 0812345678 หรือ +66812345678)')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('http://localhost:3000/api/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber: phoneNumber.replace(/\s/g, '') }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'เกิดข้อผิดพลาด')
        return
      }

      setMessage(data.message || 'ส่ง OTP ไปยังเบอร์ของคุณแล้ว')
      setStep('verify')
    } catch (err) {
      setError(err.message || 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!otp.trim()) {
      setError('กรุณาใส่รหัส OTP')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('http://localhost:3000/api/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: phoneNumber.replace(/\s/g, ''),
          otp: otp,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'ยืนยัน OTP ไม่สำเร็จ')
        return
      }

      setMembershipData(data.membership)
      setMessage('✓ ยืนยัน OTP สำเร็จ! ยินดีต้อนรับสู่สมาชิก 🎉')
      setStep('success')
    } catch (err) {
      setError(err.message || 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setPhoneNumber('')
    setOtp('')
    setStep('request')
    setMessage('')
    setError('')
    setMembershipData(null)
  }

  return (
    <div className="app-container">
      <div className="form-card">
        <h1>🔐 ยืนยันตัวตนด้วย OTP</h1>
        <p className="subtitle">ส่งรหัส OTP ไปยังเบอร์โทรศัพท์ของคุณ</p>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        {step === 'request' ? (
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label htmlFor="phone">เบอร์โทรศัพท์</label>
              <input
                id="phone"
                type="tel"
                placeholder="0812345678 หรือ +66812345678"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={loading}
                className="phone-input"
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'กำลังส่ง...' : 'ส่ง OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="form-group">
              <label htmlFor="otp">รหัส OTP</label>
              <input
                id="otp"
                type="text"
                placeholder="กรอกรหัส 6 หลัก"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength="6"
                disabled={loading}
                className="otp-input"
              />
              <small className="phone-display">ส่งไปยัง: {phoneNumber}</small>
            </div>

            <div className="button-group">
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="btn btn-primary"
              >
                {loading ? 'กำลังยืนยัน...' : 'ยืนยัน OTP'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('request')
                  setOtp('')
                  setMessage('')
                }}
                className="btn btn-secondary"
              >
                กลับไป
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default App
