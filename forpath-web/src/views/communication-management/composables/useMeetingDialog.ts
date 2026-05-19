import { ref } from 'vue'
import type { Meeting } from '../types/communication'
import { MEETING_LIST } from '../utils/constants'

/**
 * 会议对话框管理
 */
export function useMeetingDialog() {
  const meetingDialogVisible = ref(false)
  const meetingList = ref<Meeting[]>(MEETING_LIST)

  const showMeetingDialog = () => {
    meetingDialogVisible.value = true
  }

  return {
    meetingDialogVisible,
    meetingList,
    showMeetingDialog
  }
}
