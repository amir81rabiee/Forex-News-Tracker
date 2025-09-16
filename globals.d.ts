declare const electronAPI: typeof import("./src/electron/preload").electronAPI;
interface Window {
	electronAPI: ElectronAPI;
}