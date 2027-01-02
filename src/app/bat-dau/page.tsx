import type { Metadata } from "next";
import { OnboardingGate } from "./onboarding-gate";

export const metadata: Metadata = {
  title: "Giới thiệu & Bắt đầu",
  description:
    "Tìm hiểu nhanh cách EduFlow hoạt động và thiết lập hồ sơ học tập cá nhân trong 30 giây — không cần đăng nhập hay mật khẩu.",
};

export default function OnboardingPage() {
  return <OnboardingGate />;
}
