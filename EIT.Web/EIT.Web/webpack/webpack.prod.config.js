const merge = require('webpack-merge');
const baseConfig = require('./webpack.config.js');
const path = require("path");
const webpack = require("webpack");
const ReplaceInFileWebpackPlugin = require('replace-in-file-webpack-plugin');
const fs   = require('fs');
const CopyWebpackPlugin = require('copy-webpack-plugin');

baseConfig.plugins = (baseConfig.plugins || []).filter(
	plugin => !(plugin instanceof CopyWebpackPlugin)
);

const prodConfig = merge(baseConfig, {
	output: {
		path: path.resolve(__dirname, '../build'), 
	},

	plugins: [
		new webpack.DefinePlugin({
			webpack: {
				production: true,
				core: JSON.stringify('esri'),
			},
			__VERSION__DATE__: JSON.stringify(new Date().toLocaleDateString()),
		}),

		new CopyWebpackPlugin({
			patterns: [
				{
					from: '../BaseProject/Config',
					to: 'BaseProject/Config',
					globOptions: {
						dot: true,
					},
					transform(content, path) {
						if (path.endsWith('.json')) {
							const data = content.toString();
							const regex = /https:\/\/localhost:7003/g;
							const matches = data.match(regex);
							if (matches) {
								console.log(`Replaced in: ${path}`);
							}
							const replaced = data.replace(regex, 'https://sipbg.gov.bg/EsriBg.IDP.EIT.BFF.API');
							return Buffer.from(replaced);
						}
						return content;
					},
				},
				{
                    from: '../BaseProject/Resources',
                    to: 'BaseProject/Resources',
                },
                {
                    from: './result',
                    to: 'result',
                }
			],
		}),
	],
});

module.exports = prodConfig;

// module.exports = merge(baseConfig, {
// 	output: {
// 		path: path.join(__dirname, "../", "build")
// 	}
// });

// module.exports.plugins.unshift(
// 	new webpack.DefinePlugin({
// 		'webpack': {
// 		  production: true,
// 		  core: JSON.stringify("esri"),
// 		},
// 		'__VERSION__DATE__': JSON.stringify(new Date().toLocaleDateString())
// 	})
// )

// module.exports.plugins.push(
// 	new ReplaceInFileWebpackPlugin(
// 		[
// 			{
// 				dir: path.join(__dirname, "../", "build/BaseProject/Config/apps"),
// 				test: /\.(json|html)$/,
// 				// files: ['**/*.js', '**/*.html'],
// 				rules: [
// 					{
// 						search: 'https://localhost:7003',
// 						replace: 'https://<GIS_SERVER_HOST>'
// 					}
// 				]
// 			}
// 		]
// 	),
// 	{
// 		apply(compiler) {
// 		  compiler.hooks.afterEmit.tap('VerifyReplacementPlugin', (compilation) => {
// 			console.log(compiler.options.output.path);
// 			const outFile = path.resolve(compiler.options.output.path, 'BaseProject/Config/apps/config.json');
// 			const contents = fs.readFileSync(outFile, 'utf8');
// 			if (!contents.includes('https://<GIS_SERVER_HOST>/EsriBg.IDP.Web/')) {
// 			  console.log('[Verify] ✅ replacement is present in main.js on disk');
// 			} else {
// 			  console.warn('[Verify] ❌ replacement NOT found in main.js');
// 			}
// 		  });
// 		}
// 	  }
// )

// module.exports.module.rules.push(
// 	{
//         test: /\.(json|html)$/, // Apply only to JS
//         loader: StringReplacePlugin.replace({
//           replacements: [
//             {
//               pattern: 'https://localhost:7003',
//               replacement: () => 'https://<GIS_SERVER_HOST>',
//             },
//           ],
//         }),
//       },
// )