import React from "react";
import { useAuth } from "../hooks/useAuth";

const DebugUser = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div
      style={{
        position: "fixed",
        top: "10px",
        right: "10px",
        background: "white",
        border: "1px solid #ccc",
        padding: "10px",
        borderRadius: "5px",
        fontSize: "12px",
        zIndex: 9999,
        maxWidth: "300px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
      }}>
      <h4>Debug User Data:</h4>
      <pre style={{ fontSize: "10px", overflow: "auto" }}>
        {JSON.stringify(user, null, 2)}
      </pre>
    </div>
  );
};

export default DebugUser;
