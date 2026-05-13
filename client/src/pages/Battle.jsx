import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";

export default function Battle() {
  const [time, setTime] = useState(300); // 5 min
  const [status, setStatus] = useState("Ongoing");

  const [code, setCode] = useState(`process.stdin.on("data", (data) => {
  console.log(data.toString().trim());
});`);

  const [output, setOutput] = useState("");

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStatus("Time Over ⏱");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  //  Run Code
  const runCode = async () => {
    try {
      const res = await fetch("http://localhost:5000/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          input: "hello", // simple test
        }),
      });

      const data = await res.json();
      setOutput(data.output);
    } catch {
      setOutput("Error");
    }
  };

  //  Submit (decide win/lose)
  const submitCode = () => {
    if (output.trim() === "hello") {
      setStatus("You Won ");
    } else {
      setStatus("Wrong Answer ");
    }
  };

  return (
    <div className="h-screen w-full bg-black text-white flex flex-col">

      {/*  Header */}
      <div className="flex justify-between items-center p-4 border-b border-white/10">
        <h1 className="text-xl font-bold"> Battle Mode</h1>
        <div className="text-lg">TIMER {time}s</div>
      </div>

      {/*  Players */}
      <div className="flex justify-between px-6 py-2 text-sm">
        <p>You </p>
        <p>Opponent </p>
      </div>

      {/*  Problem */}
      <div className="p-4 border-b border-white/10">
        <h2 className="font-bold mb-1">Problem</h2>
        <p className="text-gray-400">
          Print the input string.
        </p>
      </div>

      {/*  Editor */}
      <div className="flex-1 p-4">

        <div className="flex justify-between mb-2">
          <h2 className="font-bold">Editor</h2>

          <div className="flex gap-2">
            <button
              onClick={runCode}
              className="px-3 py-1 bg-green-600 rounded"
            >
               Run
            </button>

            <button
              onClick={submitCode}
              className="px-3 py-1 bg-blue-600 rounded"
            >
              Submit
            </button>
          </div>
        </div>

        <div className="h-[80%] rounded overflow-hidden">
          <Editor
            height="100%"
            language="javascript"
            value={code}
            onChange={(value) => setCode(value || "")}
            theme="vs-dark"
          />
        </div>
      </div>

      {/* 🏆 Status */}
      <div className="p-4 border-t border-white/10 text-center">
        <p>Status: {status}</p>
        <p className="text-green-400 mt-1">{output}</p>
      </div>

    </div>
  );
}