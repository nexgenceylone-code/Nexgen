
import { AutonomousDealLifecycleEngine } from "./server/autonomousDealLifecycleEngine";

const engine = new AutonomousDealLifecycleEngine();
console.log("Starting evaluation...");
engine.evaluateDeal('deal_test_1784794313188').then(() => console.log("Done")).catch(console.error);
