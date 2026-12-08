// Grok AI client using Puter.js
// This client wraps the puter.ai.chat API to generate explanations for movies.
// It runs entirely in the browser, so no server-side keys are needed.

export interface GrokResponse {
    content: string;
}

export interface MovieDNA {
    thematicMarkers: string[];
    settingAtmosphere: string;
    narrativeTropes: string[];
    characterArchetypes: string[];
}

export class GrokClient {
    private model = "x-ai/grok-4-1-fast"; // Primary Grok model

    /**
     * Generate a short explanation/reason for a given movie title.
     * @param title The movie title to generate a reason for.
     * @returns The generated text.
     */
    async getReason(title: string): Promise<string> {
        // Ensure Puter is loaded
        if (!(window as any).puter?.ai?.chat) {
            throw new Error("Puter AI SDK not available. Ensure the script is loaded in index.html.");
        }
        const prompt = `Provide a concise, engaging reason why a viewer should watch the movie "${title}". Keep it under 30 words.`;

        try {
            const response: any = await (window as any).puter.ai.chat(prompt, { model: this.model });
            return response?.message?.content || response?.content || response || "";
        } catch (error) {
            console.warn(`AI model ${this.model} failed, falling back to gpt-4o-mini:`, error);
            try {
                const fallbackResponse: any = await (window as any).puter.ai.chat(prompt, { model: "gpt-4o-mini" });
                return fallbackResponse?.message?.content || fallbackResponse?.content || fallbackResponse || "";
            } catch (fallbackError) {
                console.error("All AI models failed:", fallbackError);
                return "Interesting choice! This movie offers a unique thematic experience.";
            }
        }
    }

    /**
     * Helper to safely parse JSON from AI responses, stripping markdown and common junk.
     */
    private safeJsonParse(content: string, fallback: any): any {
        try {
            // Remove markdown code blocks if present
            const cleanContent = content.replace(/```json|```/g, "").trim();
            // Try to find the first '{' or '[' and the last '}' or ']'
            const match = cleanContent.match(/[\{\[][\s\S]*[\}\]]/);
            if (!match) return fallback;

            // Clean common AI trailing commas before closing braces/brackets
            const sanitized = match[0].replace(/,\s*([\}\]])/g, "$1");
            return JSON.parse(sanitized);
        } catch (e) {
            console.warn("JSON Parse failed for content:", content, e);
            return fallback;
        }
    }

    /**
     * Extract high-level "Plot DNA" markers from a movie overview.
     */
    async analyzeMovieDNA(title: string, overview: string): Promise<MovieDNA> {
        if (!(window as any).puter?.ai?.chat) throw new Error("Puter AI SDK not available.");

        const prompt = `Analyze the cinematic DNA of "${title}".
Overview: "${overview}"

Provide a deep structural analysis across these dimensions:
1. "thematicMarkers": [Core philosophical or structural themes]
2. "settingAtmosphere": [Visceral description of the world]
3. "narrativeTropes": [Key storytelling devices used]
4. "characterArchetypes": [Psychological profiles]
5. "lineageContext": [Is this a remake? Or an original work? Mention original title if it's a remake.]

Return exactly a JSON object (no markdown).`;

        try {
            const response: any = await (window as any).puter.ai.chat(prompt, { model: this.model });
            const content = response?.message?.content || response?.content || response || "{}";
            return this.safeJsonParse(content, {
                thematicMarkers: ["universal human conflict", "journey"],
                settingAtmosphere: "Cinematic",
                narrativeTropes: ["classic setup"],
                characterArchetypes: ["protagonist"]
            });
        } catch (e) {
            console.warn("DNA extraction failed, using structural fallback", e);
            return {
                thematicMarkers: ["universal human conflict", "journey"],
                settingAtmosphere: "Cinematic",
                narrativeTropes: ["classic setup"],
                characterArchetypes: ["protagonist"]
            };
        }
    }

    /**
     * Simulates a deep internet search for the latest trivia and market context
     */
    async simulateInternetSearch(query: string): Promise<{ sources: string[], insights: string[] }> {
        if (!(window as any).puter?.ai?.chat) throw new Error("Puter AI SDK not available.");

        const prompt = `Perform a simulated deep-search for latest trivia, cultural impact, and unique context for: "${query}".
Return exactly a JSON object (no markdown) with:
- "sources": [List of 3-4 reputable simulated domains like "letterboxd.com", "variety.com"]
- "insights": [3 unique, interesting facts or cultural insights about the movie]

Response must be valid JSON only.`;

        try {
            const response: any = await (window as any).puter.ai.chat(prompt, { model: this.model });
            const content = response?.message?.content || response?.content || response || "{}";
            return this.safeJsonParse(content, {
                sources: ["imdb.com", "rottentomatoes.com"],
                insights: ["A modern cinematic staple.", "Highly discussed in creative circles."]
            });
        } catch (e) {
            console.warn("Internet search simulation failed, using fallback", e);
            return {
                sources: ["imdb.com", "rottentomatoes.com"],
                insights: ["A modern cinematic staple.", "Highly discussed in creative circles."]
            };
        }
    }

    /**
     * Rank and select top candidates based on their plot similarity to a target movie's DNA, 
     * while respecting user preferences for talent and remakes.
     */
    async rankCandidates(targetTitle: string, targetDNA: any, candidates: any[], customization?: any): Promise<any[]> {
        if (!(window as any).puter?.ai?.chat) throw new Error("Puter AI SDK not available.");
        if (candidates.length === 0) return [];

        const candidateSummary = candidates.map((c, i) => `${i}: "${c.title}" - ${c.overview.substring(0, 200)}...`).join('\n');

        const prompt = `You are a world-class cinematic analyst.
Target Movie: "${targetTitle}"
Thematic DNA: ${targetDNA.thematicMarkers.join(', ')}
Setting/Atmosphere: ${targetDNA.settingAtmosphere}
Plot Trope DNA: ${targetDNA.narrativeTropes.join(', ')}

Your task is to identify the 5 movies from the candidates below that share the deepest structural and thematic similarity—not just genre, but "Plot DNA" resonance.

Candidates:
${candidateSummary}

Priorities:
- THEMATIC MATCH: Favor candidates that mirror "${targetDNA.thematicMarkers.join(', ')}"
- NARRATIVE BEATS: Look for similar tropes like "${targetDNA.narrativeTropes.join(', ')}"
${customization?.talent ? `- TALENT MATCHING: Favor staff/cast similar to "${customization.talent}"` : ''}
${customization?.remakeStrategy === 'no_remakes' ? `- EXCLUSION: Strictly penalize/exclude remakes.` : ''}
${customization?.remakeStrategy === 'prioritize_original' ? `- LINEAGE: Prioritize the older/original version of a title.` : ''}

Return exactly a JSON array of the indices (e.g., [2, 5, 0, 12, 4]) of your top picks in order of similarity.
Response must be valid JSON only.`;

        try {
            const response: any = await (window as any).puter.ai.chat(prompt, { model: this.model });
            const content = response?.message?.content || response?.content || response || "[]";
            const indices = this.safeJsonParse(content, []);
            return indices.map((idx: number) => candidates[idx]).filter(Boolean).slice(0, 5);
        } catch (e) {
            console.warn("Failed to parse rankings, returning original top 5", e);
            return candidates.slice(0, 5);
        }
    }

    /**
     * Generates a "Social Discouse" snippet simulating why movie fans link two movies.
     */
    async getPlotSimilarityDiscussion(targetTitle: string, recommendedTitle: string): Promise<string> {
        if (!(window as any).puter?.ai?.chat) throw new Error("Puter AI SDK not available.");

        const prompt = `Act as a cinematic historian and Reddit/Letterboxd enthusiast. 
Explain in a few sentences why fans of "${targetTitle}" often discuss and compare it to "${recommendedTitle}". 
Specifically mention shared plot beats, hidden thematic parallels, or "if you liked X for its Y, you'll love Z" logic.
Keep it under 60 words and make it sound like an expert online discussion snippet.`;

        try {
            const response: any = await (window as any).puter.ai.chat(prompt, { model: this.model });
            return response?.message?.content || response?.content || response || "";
        } catch (error) {
            return `Cinematic circles frequently pair these two due to their shared narrative DNA and thematic resonance.`;
        }
    }
}

export const grokClient = new GrokClient();
