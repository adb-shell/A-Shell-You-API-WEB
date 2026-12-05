<template>
  <div>
    <el-card shadow="never">
      <el-form inline @submit.prevent="search">
        <el-form-item label="账号"><el-input v-model="query.username" clearable /></el-form-item>
        <el-button native-type="submit" type="primary">查询</el-button>
        <el-button @click="load">刷新</el-button>
      </el-form>
      <el-table :data="rows" v-loading="loading" border>
        <el-table-column prop="username" label="账号" min-width="120" />
        <el-table-column label="账号状态" width="110"><template #default="{row}">
          <el-tag :type="row.banned ? 'danger' : 'success'">{{ !row.user_exists ? '已删除' : row.banned ? '已封禁' : '已解禁' }}</el-tag>
        </template></el-table-column>
        <el-table-column prop="reason" label="封禁原因" min-width="220" />
        <el-table-column label="来源" width="100"><template #default="{row}">{{ row.source === 'automatic' ? '自动检测' : '管理员' }}</template></el-table-column>
        <el-table-column prop="device_limit" label="设备上限" width="100" />
        <el-table-column prop="online_count" label="检测在线数" width="110" />
        <el-table-column prop="session_ids" label="认证会话编号" min-width="130" />
        <el-table-column label="封禁时间" min-width="170"><template #default="{row}">{{ time(row.banned_at) }}</template></el-table-column>
        <el-table-column label="本次记录解禁时间" min-width="170"><template #default="{row}">{{ time(row.unbanned_at) }}</template></el-table-column>
        <el-table-column label="操作" width="100" fixed="right"><template #default="{row}">
          <el-button :disabled="!row.user_exists" :type="row.banned ? 'success' : 'danger'" @click="changeAccountBan(row, load)">
            {{ row.banned ? '解禁' : '封禁' }}
          </el-button>
        </template></el-table-column>
      </el-table>
      <el-pagination v-model:current-page="query.page" :page-size="query.page_size" :total="total"
        layout="prev, pager, next, total" @current-change="load" />
    </el-card>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { banList } from '@/api/account_security'
import { changeAccountBan } from './composables/security'
const query = reactive({ page: 1, page_size: 20, username: '' })
const rows = ref([])
const total = ref(0)
const loading = ref(false)
let timer
async function load () {
  if (loading.value) return
  loading.value = true
  try {
    const result = await banList({ ...query })
    rows.value = result.data.list
    total.value = result.data.total
  } catch (_) {} finally { loading.value = false }
}
function search () { query.page = 1; load() }
const time = value => value ? new Date(value * 1000).toLocaleString() : '—'
onMounted(() => { load(); timer = setInterval(load, 10000) })
onUnmounted(() => clearInterval(timer))
</script>
