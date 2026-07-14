import { Plugin } from "obsidian";
import { EditorView, Decoration, DecorationSet, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { RangeSetBuilder } from "@codemirror/state";

const DEFAULT_SETTINGS = {
	indentSize: 25,
	maxIndentSize: 600,
};

function headingIndentPlugin() {
	return ViewPlugin.fromClass(
		class {
			decorations: DecorationSet;

			constructor(view: EditorView) {
				this.decorations = this.buildDecorations(view);
			}

			update(update: ViewUpdate) {
				this.decorations = this.buildDecorations(update.view);
			}

			buildDecorations(view: EditorView) {
				const builder = new RangeSetBuilder<Decoration>();
				const doc = view.state.doc;
				let currentIndent = 0;
				let lineIndent = DEFAULT_SETTINGS.indentSize;
				let insertIndent = 0;

				for (let { from, to } of view.visibleRanges) {
					let lineStart = from;
					while (lineStart <= to) {
						// Get line at current position
						const line = doc.lineAt(lineStart);
						// Number of '#' chars at the start of the line
						const match = line.text.match(/^(#{1,6})\s/);

						// Get number of tabs (= 4 spaces) at the start of the line
						const indentMatch = line.text.match(/^(\t+| +)/);
						let indentLevel = 0;
						if (indentMatch) {
							const raw = indentMatch[1];
							indentLevel = raw.includes("\t")
								? raw.length           // 1 tab = 1 indent
								: Math.floor(raw.length / 4); // 4 spaces = 1 indent
						}
						const tabIndent = indentLevel * DEFAULT_SETTINGS.indentSize;
					
						// if it's a header, calculate the indent based on the level
						if (match) {
							// Update indent infos
							const respectiveHeadingIndent = (match[1].length - 1) * DEFAULT_SETTINGS.indentSize;
							currentIndent = Math.min(respectiveHeadingIndent, DEFAULT_SETTINGS.maxIndentSize);
							lineIndent = currentIndent + DEFAULT_SETTINGS.indentSize;
							// Set indent for the line
							insertIndent = currentIndent;
						} else {
							// Set indent for the line
							insertIndent = lineIndent + tabIndent;
						}
						const deco = Decoration.line({
							attributes: {
								style: `padding-left: ${insertIndent}px !important;`,
								class: "cm-line"
							},
						});
						builder.add(line.from, line.from, deco);
						lineStart = line.to + 1;
					}
				}
				return builder.finish();
			}
		},
		{
			decorations: (v) => v.decorations,
		}
	);
}

export default class Indenture extends Plugin {
	async onload() {
		console.log("Indenture plugin loaded");

		this.registerEditorExtension(headingIndentPlugin());
	}

	onunload() {
		console.log("Indenture plugin unloaded");
	}
}
