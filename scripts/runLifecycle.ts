import { runLifecycleMonitor } from "../server/lifecycleMonitor";

async function main() {
    console.log("Starting Autonomous Deal Engine...");
    while(true) {
        try {
            await runLifecycleMonitor();
            // Sleep for 30 seconds before next batch
            await new Promise(resolve => setTimeout(resolve, 30000));
        } catch (e) {
            console.error("Critical error in engine loop", e);
            await new Promise(resolve => setTimeout(resolve, 60000));
        }
    }
}
main();
