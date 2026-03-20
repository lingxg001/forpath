import request from '@/utils/request';

export interface DashboardStatistics {
  specimens: number;
  pending: number;
  critical: number;
  equipment: number;
  personnel: number;
  documents: number;
}

export interface TodoItem {
  id: number;
  title: string;
  desc: string;
  icon: string;
  iconClass: string;
  priority: string;
  dueDate: string;
}

export interface ChartData {
  months: string[];
  qcPassRates: number[];
  eqaPassRates: number[];
  tats: number[];
  errorRates: number[];
}

// 获取统计数据
export const getDashboardStatistics = (): Promise<DashboardStatistics> => {
  return request.get('/dashboard/statistics');
};

// 获取待办事项
export const getTodoList = (): Promise<TodoItem[]> => {
  return request.get('/dashboard/todos');
};

// 获取图表数据
export const getChartData = (): Promise<ChartData> => {
  return request.get('/dashboard/chart-data');
};

// 完成待办
export const completeTodo = (id: number): Promise<void> => {
  return request.post(`/dashboard/todos/${id}/complete`);
};
