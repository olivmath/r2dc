"use client";

import { useSignerStatus } from "@account-kit/react";
import LoginCard from "./components/login-card";
import Header from "./components/header";
import FlipperCard from "./components/flipper-card";

export default function Home() {
  const signerStatus = useSignerStatus();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <Header />
      <div className="bg-bg-main bg-cover bg-center bg-no-repeat h-[calc(100vh-4rem)]">
        <main className="flex items-center justify-center h-full px-4">
          {signerStatus.isConnected ? (
            <FlipperCard />
          ) : (
            <LoginCard />
          )}
        </main>
      </div>
    </div>
  );
}
