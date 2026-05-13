import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { useNavigate } from "react-router-dom";

import ReactMarkdown from "react-markdown";

import { Prism as SyntaxHighlighter }
from "react-syntax-highlighter";

import { oneDark }
from "react-syntax-highlighter/dist/esm/styles/prism";

export default function Arena() {
  const navigate = useNavigate();

  // Theme
  const [theme, setTheme] = useState("dark");

  // Code
  const [code, setCode] = useState(`process.stdin.on("data", (data) => {
  console.log(data.toString().trim());
});`);

  // Output
  const [output, setOutput] = useState([]);

  // Testcases
  const [testcases, setTestcases] = useState([
    {
      input: "",
      expected: "",
    },
  ]);

  // AI Coach
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hi, I'm your AI Coach. Ask me any DSA or coding doubt.",
    },
  ]);

  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  // Load Theme
  useEffect(() => {
    const savedTheme =
      localStorage.getItem("theme") || "dark";

    setTheme(savedTheme);

    document.documentElement.classList.toggle(
      "dark",
      savedTheme === "dark"
    );
  }, []);

  // Toggle Theme
  const toggleTheme = () => {
    const newTheme =
      theme === "dark" ? "light" : "dark";

    setTheme(newTheme);

    localStorage.setItem("theme", newTheme);

    document.documentElement.classList.toggle(
      "dark",
      newTheme === "dark"
    );
  };

  // Run Code
  const runCode = async () => {
    let results = [];

    for (let tc of testcases) {
      try {
        const res = await fetch(
          "http://localhost:5000/run",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              code,
              input: tc.input,
            }),
          }
        );

        const data = await res.json();

        const passed =
          data.output.trim() ===
          tc.expected.trim();

        results.push({
          input: tc.input,
          expected: tc.expected,
          output: data.output,
          passed,
        });

      } catch (err) {
        results.push({
          input: tc.input,
          expected: tc.expected,
          output: "Server Error",
          passed: false,
        });
      }
    }

    setOutput(results);
  };

  // Add Testcase
  const addTestcase = () => {
    setTestcases([
      ...testcases,
      {
        input: "",
        expected: "",
      },
    ]);
  };

  // AI Coach Send
  const sendMessage = async () => {
    if (!prompt.trim()) return;

    const userMessage = {
      role: "user",
      text: prompt,
    };

    setMessages((prev) => [
      ...prev,
      userMessage,
    ]);

    setLoading(true);

    try {
      const res = await fetch(
        "http://localhost:5000/chat",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            prompt,
            code,
            testcases,
          }),
        }
      );

      const data = await res.json();

      const aiMessage = {
        role: "ai",
        text: data.reply,
      };

      setMessages((prev) => [
        ...prev,
        aiMessage,
      ]);

    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            "Unable to connect to AI server.",
        },
      ]);
    }

    setLoading(false);
    setPrompt("");
  };

  return (
    <div className="h-screen w-full bg-white text-black dark:bg-black dark:text-white flex flex-col">

      {/* TOP BAR */}
      <div className="h-14 border-b border-black/10 dark:border-white/10 flex items-center justify-between px-6">

        <h1 className="text-2xl font-bold">
          AlgoArena
        </h1>

        <div className="flex gap-3">

          <button
            onClick={() => navigate("/battle")}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md transition"
          >
            Battle
          </button>

          <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded-md bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 transition"
          >
            {theme === "dark"
              ? "Dark"
              : "Light"}
          </button>

        </div>
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex flex-1 overflow-hidden">

        {/* PROBLEM */}
        <div className="w-1/2 border-r border-black/10 dark:border-white/10 p-5 overflow-y-auto">

          <h2 className="text-3xl font-bold mb-4">
            Problem
          </h2>

          <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
            Two Sum: Return output based on input.
          </p>

        </div>

        {/* EDITOR */}
        <div className="w-1/2 p-5 flex flex-col">

          <div className="flex justify-between items-center mb-3">

            <h2 className="text-3xl font-bold">
              Code Editor
            </h2>

            <button
              onClick={runCode}
              className="px-5 py-2 bg-green-600 hover:bg-green-700 rounded-md transition"
            >
              Run
            </button>

          </div>

          <div className="flex-1 rounded-xl overflow-hidden border border-black/10 dark:border-white/10">

            <Editor
              height="100%"
              language="javascript"
              value={code}
              onChange={(value) =>
                setCode(value || "")
              }
              theme={
                theme === "dark"
                  ? "vs-dark"
                  : "light"
              }
            />

          </div>

        </div>

      </div>

      {/* BOTTOM PANEL */}
      <div className="h-72 border-t border-black/10 dark:border-white/10 flex overflow-hidden">

        {/* AI COACH */}
        <div className="w-1/2 border-r border-black/10 dark:border-white/10 p-5 flex flex-col">

          <h2 className="text-3xl font-bold mb-3">
            AI Coach
          </h2>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto mb-3 space-y-3">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg max-w-[80%]
                ${
                  msg.role === "user"
                    ? "ml-auto bg-blue-600 text-white"
                    : "bg-white/10 text-white"
                }`}
              >
                <ReactMarkdown
                  components={{
                    code({
                      inline,
                      className,
                      children,
                      ...props
                    }) {
                      const match =
                        /language-(\w+)/.exec(
                          className || ""
                        );

                      return !inline && match ? (
                        <SyntaxHighlighter
                          style={oneDark}
                          language={match[1]}
                          PreTag="div"
                          {...props}
                        >
                          {String(children).replace(/\n$/, "")}
                        </SyntaxHighlighter>
                      ) : (
                        <code
                          className="bg-black/20 px-1 rounded"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
              </div>
            ))}

            {loading && (
              <div className="p-3 rounded-lg bg-white/10 text-white w-fit">
                Thinking...
              </div>
            )}

          </div>

          {/* Input */}
          <div className="flex gap-2">

            <input
              type="text"
              value={prompt}
              onChange={(e) =>
                setPrompt(e.target.value)
              }
              placeholder="Ask a coding doubt..."
              className="flex-1 p-3 rounded-lg
              bg-white text-black
              dark:bg-[#1a1a1a] dark:text-white
              border border-gray-300 dark:border-white/20
              focus:outline-none"
            />

            <button
              onClick={sendMessage}
              className="px-4 bg-purple-600 hover:bg-purple-700 rounded-lg text-white"
            >
              Send
            </button>

          </div>

        </div>

        {/* TESTCASES */}
        <div className="w-1/2 p-5 overflow-y-auto">

          <div className="flex justify-between items-center mb-4">

            <h2 className="text-3xl font-bold">
              Testcases
            </h2>

            <button
              onClick={addTestcase}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition text-white"
            >
              + Add
            </button>

          </div>

          {testcases.map((tc, index) => (
            <div
              key={index}
              className="mb-4 p-4 rounded-xl border
              bg-white dark:bg-[#111]
              border-gray-300 dark:border-white/10"
            >

              <textarea
                placeholder="Input"
                value={tc.input}
                onChange={(e) => {
                  const updated = [
                    ...testcases,
                  ];

                  updated[index].input =
                    e.target.value;

                  setTestcases(updated);
                }}
                className="w-full mb-3 p-3 rounded-lg text-sm
                bg-white text-black
                dark:bg-[#1a1a1a] dark:text-white
                border border-gray-300 dark:border-white/20
                focus:outline-none"
              />

              <input
                placeholder="Expected Output"
                value={tc.expected}
                onChange={(e) => {
                  const updated = [
                    ...testcases,
                  ];

                  updated[index].expected =
                    e.target.value;

                  setTestcases(updated);
                }}
                className="w-full mb-3 p-3 rounded-lg text-sm
                bg-white text-black
                dark:bg-[#1a1a1a] dark:text-white
                border border-gray-300 dark:border-white/20
                focus:outline-none"
              />

              {output[index] && (
                <div className="mt-2 text-sm">

                  <p className="mb-1">
                    Output:
                    <span className="ml-2 text-green-400">
                      {output[index].output}
                    </span>
                  </p>

                  <p
                    className={
                      output[index].passed
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {output[index].passed
                      ? "Passed"
                      : "Failed"}
                  </p>

                </div>
              )}

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}