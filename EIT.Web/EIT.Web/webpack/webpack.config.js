const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const HtmlWebPackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const fs = require('fs');

const webpack = require('webpack');

const ArcGISPlugin = require('@arcgis/webpack-plugin');

const path = require('path');

module.exports = {
    devServer: {
        server: {
            type: 'https',
            options: {
				ca: './server.pem',
				key: './localhost-key.pem',
				cert: './localhost.pem',
				// pfx: './localhost.pfx',
            },
        }
    },
    entry: {
        index: './src/index.tsx',
    },
    output: {
        filename: 'public/[name].bundle.js',
        publicPath: '',
        path: __dirname + '/build',
    },
    optimization: {
        minimizer: [
            new TerserPlugin({
                // cache: true,
                parallel: true,
                // sourceMap: false,
                terserOptions: {
                    output: {
                        comments: false,
                    },
                },
            }),
        ],
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                loader: 'ts-loader',
                options: {
                    transpileOnly: true,
                },
                exclude: /node_modules/,
            },
            {
                test: /\.(jpe?g|gif|png|webp)$/,
                use: [
                    {
                        loader: 'file-loader',
                        options: {
                            name: 'public/[name].[ext]',
                        },
                    },
                ],
            },
            {
                // patch, important to not match the 'arcgis-js-api'. node_modules\@arcgis\webpack-plugin\index.js have the same funcion.
                // in feature have to add more keywords like 'blueprintjs'.
                test: /\.(wsv|ttf|otf|eot|svg|woff(2)?)(\?[a-z0-9]+)?$/,
                use: [
                    {
                        loader: 'file-loader',
                        options: {
                            name: 'public/[name].[ext]',
                        },
                    },
                ],
            },
            {
                test: /\.html$/,
                use: [
                    {
                        loader: 'html-loader',
                        options: { minimize: false },
                    },
                ],
                exclude: /node_modules/,
            },
            {
                test: /\.scss$/,
                use: [MiniCssExtractPlugin.loader, 'css-loader', 'sass-loader'],
            },
            {
                test: /\.less$/,
                use: [MiniCssExtractPlugin.loader, 'css-loader', 'less-loader'],
            },
            {
                test: /\.css$/,
                use: [
                    {
                        loader: 'style-loader',
                    },
                    {
                        loader: 'css-loader',
                        options: {
                            sourceMap: true,
                        },
                    },
                ],
            },
        ],
    },
    plugins: [
        // new CleanWebpackPlugin(["dist"]),
        new CleanWebpackPlugin({
            cleanAfterEveryBuildPatterns: ['dist'],
        }),
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: '../BaseProject',
                    to: 'BaseProject',
                },
                {
                    from: './result',
                    to: 'result',
                },
                // {
                // 	from: "./src/Base/global",
                // 	to: "global"
                // }
            ],
        }),
        new ArcGISPlugin({
            features: {
                '3d': false,
            },
        }),
        new HtmlWebPackPlugin({
            template: './src/index.html',
            filename: './index.html',
            chunksSortMode: 'none',
        }),
        new MiniCssExtractPlugin({
            filename: '[name].css',
            chunkFilename: '[id].css',
        }),
        new webpack.DefinePlugin({
            webpack: {
                production: true,
                core: JSON.stringify('esri'),
            },
            __VERSION__DATE__: JSON.stringify(new Date().toLocaleDateString()),
        }),
    ],
    resolve: {
        modules: [path.resolve(__dirname, '/src'), 'node_modules/'],
        extensions: ['.ts', '.tsx', '.js', '.scss'],
        alias: {
            classnames: path.resolve(__dirname, '..', 'node_modules', 'classnames'),
            react: path.resolve(__dirname, '..', 'node_modules', 'react'),
            'react-redux': path.resolve(__dirname, '..', 'node_modules', 'react-redux'),
            '@material-ui': path.resolve(__dirname, '..', 'node_modules', '@material-ui'),
            '@arcgis/core': path.resolve(__dirname, '..', 'node_modules', '@arcgis/core'),
            axios: path.resolve(__dirname, '..', 'node_modules', 'axios'),
            // "ReactTemplate": path.resolve(
            //   __dirname,
            //   "..",
            //   "..",
            //   "..",
            //   "Lib",
            //   "v0.7",
            //   "src"
            // ),
            // "@emotion": path.resolve(__dirname, "..", "node_modules", "@emotion"),
            // "esri": path.resolve(__dirname, "..", "node_modules", "arcgis-js-api"),
            // "@esri": path.resolve(__dirname, "..", "node_modules", "@esri"),
            // 'redux-logger': path.resolve(__dirname, '..', 'node_modules', 'redux-logger'),
            // 'redux-thunk': path.resolve(__dirname, '..', 'node_modules', 'redux-thunk'),
        },
    },
};
