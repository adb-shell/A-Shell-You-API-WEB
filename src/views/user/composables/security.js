import { ElMessageBox, ElMessage } from 'element-plus'
import { banAccount, unbanAccount } from '@/api/account_security'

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
