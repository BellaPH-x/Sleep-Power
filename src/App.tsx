import React, { useMemo, useEffect, useState } from "react";

export default function App() {
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes fadeSlideIn {
        0% {
          opacity: 0;
          transform: translateX(10px) scale(0.99);
        }
        100% {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [sleepTime, setSleepTime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [tipIndex, setTipIndex] = useState(0);
  const [weeklyData, setWeeklyData] = useState([
    { day: "MON", energy: 0 },
    { day: "TUE", energy: 0 },
    { day: "WED", energy: 0 },
    { day: "THU", energy: 0 },
    { day: "FRI", energy: 0 },
    { day: "SAT", energy: 0 },
    { day: "SUN", energy: 0 },
  ]);
  const [showFullEnergy, setShowFullEnergy] = useState(false);

  const sleepHours = useMemo(() => {
    const [sleepH, sleepM] = sleepTime.split(":").map(Number);
    const [wakeH, wakeM] = wakeTime.split(":").map(Number);

    let sleepInMinutes = sleepH * 60 + sleepM;
    let wakeInMinutes = wakeH * 60 + wakeM;

    if (wakeInMinutes <= sleepInMinutes) {
      wakeInMinutes += 24 * 60;
    }

    return Number(((wakeInMinutes - sleepInMinutes) / 60).toFixed(1));
  }, [sleepTime, wakeTime]);

  // ENERGY FUNCTION BASED ON YOUR GRAPH
  const rawEnergy = useMemo(() => {
    let result = 0;

    if (sleepHours >= 0 && sleepHours < 8) {
      result = -0.65 * sleepHours ** 2 + 17.7 * sleepHours;
    } else if (sleepHours >= 8 && sleepHours <= 9) {
      result = 100;
    } else {
      result = 100 - 0.29 * (sleepHours - 9) ** 3;
    }

    return Math.max(0, Math.min(100, result));
  }, [sleepHours]);

  const energy = Number(rawEnergy.toFixed(1));

  const displayEnergy = showFullEnergy
    ? `${rawEnergy.toFixed(6)}%`
    : `${energy}%`;

  const isIdeal = sleepHours >= 8 && sleepHours <= 9;
  const isOversleep = sleepHours > 9;
  const isUndersleep = sleepHours < 8;

  const batteryColor =
    energy >= 90
      ? "#34d399"
      : energy >= 70
      ? "#84cc16"
      : energy >= 50
      ? "#fbbf24"
      : "#f87171";

  const getEmoji = (value: number) => {
    if (value === 100) return "😄";
    if (value >= 81) return "🙂";
    if (value >= 61) return "😐";
    if (value >= 31) return "😕";
    if (value >= 1) return "😞";
    return "";
  };
  useEffect(() => {
    const saved = localStorage.getItem("sleepPowerWeekly");
    if (saved) {
      setWeeklyData(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const dayIndex = new Date().getDay();
    // Sunday = 0, Monday = 1, ..., Saturday = 6

    const mappedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
    // biar jadi:
    // MON = 0, TUE = 1, ..., SAT = 5, SUN = 6

    setWeeklyData((prev) => {
      const updated = [...prev];
      updated[mappedIndex] = {
        ...updated[mappedIndex],
        energy: energy,
      };

      localStorage.setItem("sleepPowerWeekly", JSON.stringify(updated));
      return updated;
    });
  }, [energy]);
  const sleepTips = [
    {
      emoji: "🛏️",
      title: "Keep a Consistent Schedule",
      text: "Try to sleep and wake up at the same time every day, even on weekends. Consistency is the #1 factor for sleep quality.",
    },
    {
      emoji: "📵",
      title: "Reduce Screen Time",
      text: "Avoid phones, tablets, and laptops at least 30 minutes before bed because blue light can delay sleep.",
    },
    {
      emoji: "☕",
      title: "Limit Caffeine",
      text: "Too much caffeine in the evening can make it harder to fall asleep and reduce sleep quality.",
    },
    {
      emoji: "🌙",
      title: "Create a Calm Night Routine",
      text: "Reading, stretching, or listening to calm music before bed can help your body relax faster.",
    },
    {
      emoji: "🌡️",
      title: "Keep Your Room Comfortable",
      text: "A cool, dark, and quiet bedroom usually helps people sleep better and wake up feeling fresher.",
    },
    {
      emoji: "🏃",
      title: "Move During the Day",
      text: "Light physical activity during the day can help your body feel naturally tired at night.",
    },
    {
      emoji: "🍽️",
      title: "Avoid Heavy Meals Late",
      text: "Eating too much right before bed may make your body uncomfortable and affect your sleep.",
    },
  ];

  const funFacts = [
    {
      emoji: "🧠",
      title: "Memory Boost",
      text: "Sleep helps your brain consolidate memories. Students who sleep 8+ hours retain more information.",
    },
    {
      emoji: "💪",
      title: "Muscle Recovery",
      text: "During deep sleep, your body releases growth hormone which supports recovery and repair.",
    },
    {
      emoji: "⚡",
      title: "Energy Reset",
      text: "Getting enough sleep helps restore your body’s energy and improves daily performance.",
    },
    {
      emoji: "😊",
      title: "Mood Stability",
      text: "Healthy sleep supports emotional balance and helps reduce irritability and low mood.",
    },
    {
      emoji: "🌙",
      title: "Night Repair",
      text: "Your body performs important repair processes while you sleep, especially during deeper sleep stages.",
    },
    {
      emoji: "📚",
      title: "Better Learning",
      text: "Adequate sleep can support concentration, learning ability, and classroom performance throughout the day.",
    },
  ];
  const nextTip = () => {
    setTipIndex((prev) => (prev + 1) % sleepTips.length);
  };

  const prevTip = () => {
    setTipIndex((prev) => (prev - 1 + sleepTips.length) % sleepTips.length);
  };
  const getEnergyColor = (value: number) => {
    if (value >= 90) return "#35c98b"; // high
    if (value >= 70) return "#8ccf3f"; // good
    if (value >= 50) return "#f0b63f"; // medium
    return "#ef7a72"; // low
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <img
            src="https://media.base44.com/images/public/69c174cc77776fcff0b7e4b3/0e3dc48f8_generated_image.png"
            alt="Sleep Power Logo"
            style={styles.logo}
          />
          <h1 style={styles.title}>
            SLEEP <span style={styles.powerHighlight}>POWER</span>
          </h1>
          <p style={styles.description}>
            An innovative application designed for teens that improves sleep
            habits by showing how sleep duration affects energy level and gives
            warnings whenever needed.
          </p>
        </div>

        {/* Input Card */}
        <div style={styles.mainCard}>
          <div style={styles.inputRow}>
            <div style={styles.inputBox}>
              <label style={styles.label}>🌙 Bedtime</label>
              <input
                type="time"
                value={sleepTime}
                onChange={(e) => setSleepTime(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputBox}>
              <label style={styles.label}>☀️ Wake Up</label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.durationPill}>
            Sleep Duration: <strong>{sleepHours} hours</strong>
          </div>
        </div>

        {/* Battery */}
        <div style={styles.batterySection}>
          <div style={styles.detailedVersionWrap}>
            <button
              style={styles.detailedVersionBtn}
              onClick={() => setShowFullEnergy(!showFullEnergy)}
            >
              {showFullEnergy ? "Simple Version" : "Detailed Version"}
            </button>
          </div>

          <p style={styles.batteryLabel}>Your Energy Level</p>

          <div style={styles.verticalBatteryWrap}>
            <div style={styles.verticalBatteryHead}></div>

            <div style={styles.verticalBatteryShell}>
              <div
                style={{
                  ...styles.verticalBatteryFill,
                  height: `${energy}%`,
                  background: `linear-gradient(to top, ${batteryColor}, ${batteryColor})`,
                }}
              />
            </div>
          </div>

          <p style={{ ...styles.energyPercent, color: batteryColor }}>
            {displayEnergy}
          </p>
        </div>
        {/* Success Banner */}
        {isIdeal && (
          <div style={styles.successBanner}>
            <p style={styles.successHeading}>🎉 Well done! 🎉</p>
            <p style={styles.successText}>
              You reached your ideal sleep duration today. Keep maintaining this
              healthy habit for better energy and focus.
            </p>
          </div>
        )}

        {/* Warning Banner */}
        {(isUndersleep || isOversleep) && (
          <div style={styles.warningBanner}>
            <p style={styles.warningHeading}>⚠️ Warning ⚠️</p>
            <p style={styles.warningText}>
              {isOversleep
                ? `You overslept by ${(sleepHours - 9).toFixed(1)} hour${
                    sleepHours - 9 >= 2 ? "s" : ""
                  }, try to stay consistent with your wake-up time tomorrow to keep your energy stable!`
                : `You are ${(8 - sleepHours).toFixed(1)} hour${
                    8 - sleepHours >= 2 ? "s" : ""
                  } short of the ideal 8 hours. This may reduce your focus and emotional stability. Try sleeping earlier tonight!`}
            </p>
          </div>
        )}

        {/* Weekly Energy Graph */}
        <div style={styles.graphSection}>
          <div style={styles.graphLabelRow}>
            <span style={styles.graphIcon}>⚡</span>
            <p style={styles.graphMiniTitle}>WEEKLY ENERGY</p>
          </div>

          <div style={styles.graphCard}>
            <h2 style={styles.graphTitle}>Your Energy This Week</h2>
            <p style={styles.graphSubtitle}>
              Daily energy level based on your sleep hours
            </p>

            <div style={styles.chartArea}>
              {weeklyData.map((item, index) => (
                <div key={index} style={styles.barColumn}>
                  <div style={styles.emojiSpace}>{getEmoji(item.energy)}</div>

                  <div style={styles.barTrack}>
                    <div
                      style={{
                        ...styles.barFill,
                        height: `${item.energy}%`,
                        background:
                          item.energy === 0
                            ? "#dbe7df"
                            : getEnergyColor(item.energy),
                      }}
                    />
                  </div>

                  <p style={styles.barPercent}>
                    {item.energy === 0 ? "—" : `${item.energy}%`}
                  </p>
                  <p style={styles.barDay}>{item.day}</p>
                </div>
              ))}
            </div>

            <div style={styles.graphDivider}></div>

            <div style={styles.legendWrap}>
              <span style={styles.legendItem}>😞 1–30% Very Low</span>
              <span style={styles.legendItem}>😕 31–60% Low</span>
              <span style={styles.legendItem}>😐 61–80% Fair</span>
              <span style={styles.legendItem}>🙂 81–99% Good</span>
              <span style={styles.legendItem}>😄 100% Peak</span>
            </div>
          </div>
        </div>

        {/* Sleep Tips */}
        <div style={styles.section}>
          <div style={styles.graphLabelRow}>
            <span style={styles.graphIcon}>🌙</span>
            <p style={styles.graphMiniTitle}>SLEEP TIPS</p>
          </div>

          <div key={tipIndex} style={styles.tipsFlashcard}>
            <div style={styles.tipsFlashcardInner}>
              <div style={styles.tipEmojiWrap}>
                <span style={styles.tipEmojiBig}>
                  {sleepTips[tipIndex].emoji}
                </span>
              </div>

              <div style={styles.tipTextWrap}>
                <p style={styles.tipFlashTitle}>{sleepTips[tipIndex].title}</p>
                <p style={styles.tipFlashText}>{sleepTips[tipIndex].text}</p>
              </div>
            </div>

            <div style={styles.carouselBottom}>
              <button style={styles.arrowBtn} onClick={prevTip}>
                ‹
              </button>

              <div style={styles.dotsWrap}>
                {sleepTips.map((_, index) => (
                  <span
                    key={index}
                    style={{
                      ...styles.dot,
                      ...(index === tipIndex ? styles.activeDot : {}),
                    }}
                  />
                ))}
              </div>

              <button style={styles.arrowBtn} onClick={nextTip}>
                ›
              </button>
            </div>
          </div>
        </div>

        {/* Fun Facts */}
        <div style={styles.section}>
          <div style={styles.graphLabelRow}>
            <span style={styles.graphIcon}>✨</span>
            <p style={styles.graphMiniTitle}>FUN FACTS</p>
          </div>

          <div style={styles.funFactsGrid}>
            {funFacts.map((fact, index) => (
              <div key={index} style={styles.funFactCard}>
                <div style={styles.funFactIconWrap}>
                  <span style={styles.funFactEmoji}>{fact.emoji}</span>
                </div>
                <p style={styles.funFactTitle}>{fact.title}</p>
                <p style={styles.funFactText}>{fact.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p style={styles.footer}>
          Energy estimation based on sleep science research. Optimal sleep for
          teenagers are between 8–9 hours.
        </p>
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  powerHighlight: {
    color: "#24563a",
  },

  detailedVersionWrap: {
    width: "100%",
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "0px",
  },

  detailedVersionBtn: {
    border: "1.2px solid #d8e4dd",
    background: "#f6faf7",
    color: "#4f6b5f",
    borderRadius: "16px",
    padding: "10px 14px",
    fontSize: "12px",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(15,23,42,0.03)",
  },

  funFactsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "16px",
  },

  funFactCard: {
    background: "#ffffff",
    border: "1px solid #dfe8e2",
    borderRadius: "26px",
    padding: "22px",
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
    minHeight: "190px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
  },

  funFactIconWrap: {
    width: "48px",
    height: "48px",
    borderRadius: "16px",
    background: "#f3f7f4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "14px",
  },

  funFactEmoji: {
    fontSize: "24px",
    lineHeight: 1,
  },

  funFactTitle: {
    fontSize: "18px",
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 10px 0",
    lineHeight: 1.3,
  },

  funFactText: {
    fontSize: "14.5px",
    color: "#64706b",
    lineHeight: 1.85,
    margin: 0,
  },
  tipsFlashcard: {
    background: "#ffffff",
    border: "1.5px solid #dce8df",
    borderRadius: "28px",
    padding: "28px 26px 22px",
    boxShadow: "0 8px 24px rgba(15,23,42,0.04)",
    animation: "fadeSlideIn 0.35s ease",
  },

  tipsFlashcardInner: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "18px",
  },

  tipEmojiWrap: {
    width: "52px",
    height: "52px",
    borderRadius: "16px",
    background: "#f3f7f4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  tipEmojiBig: {
    fontSize: "28px",
    lineHeight: 1,
  },

  tipTextWrap: {
    width: "100%",
  },

  tipFlashTitle: {
    fontSize: "18px",
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 10px 0",
    lineHeight: 1.3,
  },

  tipFlashText: {
    fontSize: "15px",
    color: "#64706b",
    lineHeight: 1.9,
    margin: 0,
  },

  carouselBottom: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "26px",
  },

  arrowBtn: {
    width: "40px",
    height: "40px",
    borderRadius: "999px",
    border: "none",
    background: "#f2f6f3",
    color: "#7b8d83",
    fontSize: "24px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  dotsWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  dot: {
    width: "7px",
    height: "7px",
    borderRadius: "999px",
    background: "#d9e4dd",
    display: "inline-block",
  },

  activeDot: {
    width: "18px",
    background: "#35c98b",
  },
  page: {
    minHeight: "100vh",
    background: "#f3f7f4",
    padding: "28px 16px 60px",
    fontFamily: "Inter, Arial, sans-serif",
  },
  container: {
    maxWidth: "920px",
    margin: "0 auto",
  },
  header: {
    textAlign: "center",
    marginBottom: "34px",
  },
  logo: {
    width: "150px",
    height: "150px",
    borderRadius: "28px",
    marginBottom: "15px",
    filter:
      "drop-shadow(0 0 18px rgba(72, 153, 104, 0.16)) drop-shadow(0 0 34px rgba(102, 187, 128, 0.10))",
  },
  title: {
    fontSize: "60px",
    fontWeight: 800,
    margin: 0,
    marginBottom: "20px",
    color: "#0f172a",
    letterSpacing: "0.4px",
  },

  description: {
    fontSize: "16px",
    color: "#6b7280",
    maxWidth: "700px",
    margin: "0 auto",
    lineHeight: 1.8,
  },
  mainCard: {
    background: "#ffffff",
    border: "1px solid #dce6de",
    borderRadius: "28px",
    padding: "28px",
    boxShadow: "0 8px 25px rgba(15,23,42,0.04)",
    marginBottom: "28px",
  },
  inputRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "18px",
    justifyContent: "center",
  },
  inputBox: {
    flex: "1 1 250px",
    minWidth: "240px",
  },
  label: {
    display: "block",
    marginBottom: "10px",
    fontSize: "14px",
    fontWeight: 600,
    color: "#0f172a",
  },
  input: {
    width: "100%",
    padding: "15px 18px",
    borderRadius: "18px",
    border: "1px solid #d4ddd6",
    fontSize: "16px",
    background: "#f9fbfa",
    color: "#0f172a",
    boxSizing: "border-box",
    outline: "none",
  },
  durationPill: {
    marginTop: "22px",
    display: "inline-block",
    background: "#edf8f1",
    color: "#2e7d5b",
    padding: "12px 20px",
    borderRadius: "999px",
    fontSize: "15px",
    fontWeight: 700,
  },
  batterySection: {
    background: "#ffffff",
    border: "1px solid #dfe8e2",
    borderRadius: "34px",
    padding: "44px 26px 38px",
    textAlign: "center",
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
    marginBottom: "30px",
  },
  batteryLabel: {
    fontSize: "26px",
    fontWeight: 800,
    color: "#274f3c",
    marginTop: "0px",
    marginBottom: "40px",
    textAlign: "center",
    letterSpacing: "0.02em",
    lineHeight: 1.2,
  },

  verticalBatteryWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },
  verticalBatteryHead: {
    width: "45px",
    height: "10px",
    borderRadius: "999px",
    background: "#c8d4cd",
    marginBottom: "2px",
  },
  verticalBatteryShell: {
    width: "130px",
    height: "270px",
    border: "2.5px solid #d7e2db",
    borderRadius: "40px",
    padding: "10px",
    background: "linear-gradient(to bottom, #f9fcfa, #f2f7f4)",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    overflow: "hidden",
    boxShadow:
      "inset 0 1px 0 rgba(255,255,255,0.8), inset 0 0 24px rgba(15,23,42,0.03)",
  },
  verticalBatteryFill: {
    width: "100%",
    borderRadius: "30px",
    transition: "all 0.5s ease",
    boxShadow:
      "inset 0 -10px 16px rgba(255,255,255,0.18), inset 0 10px 14px rgba(255,255,255,0.08)",
  },
  energyPercent: {
    fontSize: "42px",
    fontWeight: 800,
    marginTop: "20px",
    marginBottom: 0,
  },
  successBanner: {
    width: "100%",
    maxWidth: "950px",
    margin: "30px auto 0",
    background: "#eef8f1",
    border: "3px solid #bfe5cb",
    borderRadius: "30px",
    padding: "28px 32px",
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
    textAlign: "center",
  },

  warningBanner: {
    width: "100%",
    maxWidth: "950px",
    margin: "30px auto 0",
    background: "#fbf4eb",
    border: "3px solid #efd8bb",
    borderRadius: "30px",
    padding: "28px 32px",
    boxShadow: "0 10px 28px rgba(15,23,42,0.04)",
    textAlign: "center",
  },

  bannerHeadingCenter: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 800,
    color: "#0f172a",
    lineHeight: 1.2,
  },

  successHeading: {
    margin: 0,
    fontSize: "34px",
    fontWeight: 800,
    color: "#2f6b47",
    lineHeight: 1.2,
  },

  warningHeading: {
    margin: 0,
    fontSize: "34px",
    fontWeight: 800,
    color: "#8a6642",
    lineHeight: 1.2,
  },

  successText: {
    margin: "14px auto 0",
    fontSize: "18px",
    lineHeight: 1.7,
    color: "#4f6f5c",
    maxWidth: "650px",
  },

  warningText: {
    margin: "14px auto 0",
    fontSize: "18px",
    lineHeight: 1.7,
    color: "#7a6652",
    maxWidth: "650px",
  },

  bannerTopRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    marginBottom: "14px",
  },

  successIconCircle: {
    width: "54px",
    height: "54px",
    borderRadius: "18px",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 8px 20px rgba(15,23,42,0.05)",
    flexShrink: 0,
  },

  warningIconCircle: {
    width: "54px",
    height: "54px",
    borderRadius: "18px",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 8px 20px rgba(15,23,42,0.05)",
    flexShrink: 0,
  },

  bannerEmoji: {
    fontSize: "26px",
    lineHeight: 1,
    margin: 0,
  },

  bannerMiniLabel: {
    margin: 0,
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "0.18em",
    color: "#8a968f",
  },

  bannerHeading: {
    fontSize: "24px",
    fontWeight: 700,
    color: "#0f172a",
    margin: "8px 0 10px",
  },
  bannerText: {
    fontSize: "15px",
    color: "#5f6b66",
    lineHeight: 1.8,
    margin: 0,
  },
  graphSection: {
    marginBottom: "34px",
  },
  graphLabelRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "16px",
    color: "#5f8b74",
  },
  graphIcon: {
    fontSize: "18px",
    marginTop: 38,
  },
  graphMiniTitle: {
    fontSize: "14px",
    fontWeight: 700,
    letterSpacing: "1.8px",
    marginTop: 50,
  },
  graphCard: {
    background: "#ffffff",
    border: "1px solid #dce6de",
    borderRadius: "28px",
    padding: "22px 22px 20px",
    boxShadow: "0 8px 25px rgba(15,23,42,0.04)",
  },
  graphTitle: {
    fontSize: "18px",
    fontWeight: 800,
    color: "#0f172a",
    marginBottom: "6px",
  },
  graphSubtitle: {
    fontSize: "14px",
    color: "#6d7d75",
    marginBottom: "18px",
  },
  chartArea: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: "10px",
    minHeight: "250px",
    marginBottom: "18px",
    marginTop: "8px",
  },
  barColumn: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  emojiSpace: {
    height: "28px",
    fontSize: "20px",
    marginBottom: "8px",
  },
  barTrack: {
    width: "54px",
    height: "180px",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  barFill: {
    width: "100%",
    minHeight: "6px",
    borderRadius: "14px",
    transition: "all 0.4s ease",
  },
  barPercent: {
    marginTop: "10px",
    fontSize: "14px",
    fontWeight: 700,
    color: "#2e7d5b",
    minHeight: "18px",
  },
  barDay: {
    marginTop: "4px",
    fontSize: "13px",
    fontWeight: 700,
    color: "#6d7d75",
    letterSpacing: "0.8px",
  },
  graphDivider: {
    height: "1px",
    background: "#dfe7e1",
    margin: "10px 0 16px",
  },
  legendWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px 18px",
    fontSize: "14px",
    color: "#60736b",
  },
  legendItem: {
    whiteSpace: "nowrap",
  },
  section: {
    marginBottom: "32px",
  },
  sectionTitle: {
    fontSize: "28px",
    fontWeight: 800,
    color: "#0f172a",
    marginBottom: "18px",
    textAlign: "center",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  },
  tipCard: {
    background: "#ffffff",
    border: "1px solid #dce6de",
    borderRadius: "28px",
    padding: "24px",
    boxShadow: "0 8px 25px rgba(15,23,42,0.04)",
    textAlign: "left",
  },
  tipEmoji: {
    fontSize: "28px",
    marginBottom: "10px",
  },
  tipTitle: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: "8px",
  },
  tipText: {
    fontSize: "14px",
    color: "#6b7280",
    lineHeight: 1.8,
    margin: 0,
  },
  factWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "14px",
    justifyContent: "center",
  },
  factBox: {
    background: "#ffffff",
    padding: "14px 18px",
    borderRadius: "999px",
    fontSize: "14px",
    color: "#42524c",
    fontWeight: 600,
    boxShadow: "0 8px 18px rgba(15,23,42,0.04)",
    border: "1px solid #e5ece7",
  },
  explanationCard: {
    background: "#ffffff",
    border: "1px solid #dce6de",
    borderRadius: "28px",
    padding: "26px",
    boxShadow: "0 8px 25px rgba(15,23,42,0.04)",
  },
  explanationText: {
    fontSize: "15px",
    color: "#5f6b66",
    lineHeight: 1.9,
    marginBottom: "16px",
  },
  explanationList: {
    paddingLeft: "22px",
    color: "#5f6b66",
    lineHeight: 1.9,
    fontSize: "15px",
  },
  footer: {
    textAlign: "center",
    fontSize: "13px",
    color: "#98a29d",
    marginTop: "10px",
    lineHeight: 1.8,
  },
};
