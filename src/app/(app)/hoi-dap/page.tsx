import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/page-states";
import { AskStudioLoader } from "./ask-studio";

export const metadata: Metadata = {
  title: "Hỏi đáp AI",
  description:
    "Phòng Hỏi đáp AI cùng Thầy Minh và Cô My: hỏi tự do mọi chủ đề hoặc tra cứu chuyên sâu kèm trích dẫn trang trên thư viện tài liệu.",
};

export default function AskPage() {
  return (
    <Suspense fallback={<PageLoading label="Đang mở Phòng Hỏi đáp AI…" />}>
      <AskStudioLoader />
    </Suspense>
  );
}
