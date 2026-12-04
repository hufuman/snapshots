// 工具挂在 dotapps.dev/snapshots/ 下，接口也放在同一前缀，主站 Worker 只为这些路径运行脚本
export const BASE_PATH = "/snapshots";
export const API_FETCH_PATH = `${BASE_PATH}/api/fetch`;
export const API_IMAGE_PATH = `${BASE_PATH}/api/image`;
