import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// không theo dõi thư mục làm việc: hồ sơ Chrome thử nghiệm ở đó bị khoá tệp làm máy chủ sập (EBUSY)
export default defineConfig({ plugins: [react()], server: { watch: { ignored: ["**/_w-agent/**", "**/_media/**"] } } });
