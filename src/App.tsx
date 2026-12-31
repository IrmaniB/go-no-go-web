import { sampleData } from "./data/sampleData";
import { calculateMetrics } from "./logic/metrics";

function App() {
  const metrics = calculateMetrics(sampleData);

  return (
    <main>
      <h1>🖤 Go / No-Go Command Center</h1>
      <h2>🧮 Metrics check</h2>
      <table>
        <tbody>
          {Object.entries(metrics).map(([name, value]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}

export default App;
