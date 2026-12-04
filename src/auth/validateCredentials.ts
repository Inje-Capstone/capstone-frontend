export function validateEmail(value: string) {
  const email = value.trim()
  if (!email) return '이메일을 입력해 주세요.'
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) return '이메일 주소 형식을 확인해 주세요.'
  return ''
}

export function validatePassword(password: string) {
  if (!password) return '비밀번호를 입력해 주세요.'
  if (!/^(?=.*[0-9])(?=.*[^\p{L}\p{N}\s]).{8,20}$/u.test(password)) return '비밀번호는 8~20자이며 숫자와 특수문자를 포함해야 해요.'
  return ''
}

export function validateNewPassword(password: string, confirmation: string) {
  const error = validatePassword(password)
  if (error) return error
  if (!confirmation) return '비밀번호 확인을 입력해 주세요.'
  if (password !== confirmation) return '비밀번호가 일치하지 않아요.'
  return ''
}
