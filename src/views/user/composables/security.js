import { ElMessageBox, ElMessage } from 'element-plus'
import { banAccount, unbanAccount, activationCode } from '@/api/account_security'

export async function changeAccountBan (row, refresh) {
  const userId = row.user_id || row.id
  if (row.banned) {
    const confirmed = await ElMessageBox.confirm('解禁后，该账号需要重新登录。', '解禁账号',
      { confirmButtonText: '解禁', cancelButtonText: '取消' }).catch(() => false)
    if (!confirmed) return
    if (!await unbanAccount({ user_id: userId }).catch(() => false)) return
  } else {
    const input = await ElMessageBox.prompt('请填写封禁原因，封禁后会撤销该账号所有登录会话。', '封禁账号',
      { inputValidator: value => !!value?.trim() || '请填写封禁原因',
        confirmButtonText: '封禁', cancelButtonText: '取消' }).catch(() => false)
    if (!input) return
    if (!await banAccount({ user_id: userId, reason: input.value.trim() }).catch(() => false)) return
  }
  ElMessage.success('操作成功')
  await refresh()
}

export async function createActivation (row) {
  const input = await ElMessageBox.prompt('粘贴这台 PC 登录窗口显示的设备指纹。激活码仅适用于当前账号和该指纹，有效期10分钟。',
    '生成设备激活码', { inputValidator: value => /^[0-9a-fA-F]{64}$/.test(value?.trim() || '') || '请输入64位设备指纹',
      confirmButtonText: '生成', cancelButtonText: '取消' }).catch(() => false)
  if (!input) return
  const result = await activationCode({ user_id: row.id, fingerprint: input.value.trim() }).catch(() => false)
  if (!result) return
  await ElMessageBox.alert(result.data.activation_code, '一次性激活码 · 10分钟有效',
    { confirmButtonText: '已复制或记录', closeOnClickModal: false }).catch(() => {})
}
