import { useState, useEffect } from "react";

import EditorImport from "react-simple-code-editor";
import prism from "prismjs";
import "prismjs/components/prism-javascript";
import "prismjs/themes/prism-tomorrow.css";
import MarkdownImport from "react-markdown";
import axios from "axios";
import "./App.css";

const Editor = EditorImport?.default || EditorImport;
const Markdown = MarkdownImport?.default || MarkdownImport;
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function App() {
  const [code, setCode] = useState(
    `function addNumbers(a, b) {\n  let sum = a - b;\n  console.log("Sum is: " + result);\n}\n\naddNumbers(10, 20);`
  );
  const [review, setReview] = useState("");
  const [fixedCode, setFixedCode] = useState("");
  const [showFixed, setShowFixed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    prism.highlightAll();
  }, []);

  async function handleReviewCode() {
    setLoading(true);
    setShowFixed(false);
    setCopied(false);
    try {
      const response = await axios.post(`${API_URL}/ai/get-review`, {
        prompt: code,
      });
      setReview(response.data.review || "");
      setFixedCode(response.data.fixedCode || "");
    } catch (err) {
      console.error(err);
      setFixedCode("");
      const backendMsg = err.response?.data?.message;
      setReview(backendMsg || "Error generating review. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleApplyFix() {
    if (fixedCode) {
      setCode(fixedCode);
      setShowFixed(false);
    }
  }

  async function handleCopyFixed() {
    if (!fixedCode) return;
    try {
      await navigator.clipboard.writeText(fixedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  }

  const highlightJs = (snippet) => {
    const grammar = prism.languages.javascript || prism.languages.clike;
    return prism.highlight(snippet || "", grammar, "javascript");
  };

  return (
    <div className="aurora-app">
      <header className="top-bar d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="brand-group d-flex align-items-center gap-2">
          <span className="aurora-dot" />
          <span className="brand-title">  Code Reviewer</span>
        </div>
      </header>

      <main className="workspace row g-3 m-0">
        <div className="left col-12 col-lg-6 p-0">
          <div className="pane-header">
            <span className="pane-title">Source Editor</span>
            <span className="lang-tag">JavaScript</span>
          </div>

          <div className="code">
            <Editor
              value={code}
              onValueChange={(newCode) => setCode(newCode)}
              highlight={highlightJs}
              padding={14}
              style={{
                fontFamily: '"Fira code", "Fira Mono", monospace',
                fontSize: 15,
                minHeight: "100%",
                color: "#f4f4f5",
              }}
            />
          </div>

          <button
            type="button"
            className="review"
            onClick={handleReviewCode}
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Review Code"}
          </button>
        </div>

        <div className="right col-12 col-lg-6 p-0">
          <div className="pane-header">
            <span className="pane-title">
              {showFixed ? "Corrected Code" : "AI Review"}
            </span>

            {fixedCode && (
              <div className="action-bar">
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => setShowFixed(!showFixed)}
                >
                  {showFixed ? "Back to Review" : "View Corrected Code"}
                </button>
                <button
                  type="button"
                  className="apply-btn"
                  onClick={handleApplyFix}
                >
                  Apply Fix
                </button>
                {showFixed && (
                  <button
                    type="button"
                    className="action-btn"
                    onClick={handleCopyFixed}
                  >
                    {copied ? "Copied!" : "Copy"}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="right-content">
            {loading ? (
              <p className="placeholder-msg">
                Scanning code for bugs, edge cases, and improvements...
              </p>
            ) : showFixed ? (
              <div className="fixed-code-wrapper">
                <Editor
                  value={fixedCode}
                  onValueChange={() => {}}
                  highlight={highlightJs}
                  padding={14}
                  style={{
                    fontFamily: '"Fira code", "Fira Mono", monospace',
                    fontSize: 14.5,
                    color: "#f4f4f5",
                  }}
                />
              </div>
            ) : review ? (
              <Markdown>{review}</Markdown>
            ) : (
              <p className="placeholder-msg">
                Click <strong>Review Code</strong> to get a structured critique and
                one-click fix.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;