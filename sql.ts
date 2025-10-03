// File: sql_tool_server.ts (Versión para MySQL)

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
// 1. CAMBIA LA IMPORTACIÓN: Usa 'mysql2/promise' para async/await
import { createConnection } from 'mysql2/promise'
import 'dotenv/config'

// 2. CAMBIA LA CREACIÓN DEL POOL: Usa la sintaxis de mysql2
let connection: any

async function initConnection() {
	connection = await createConnection({
		host: process.env.DB_HOST || 'localhost',
		user: process.env.DB_USER || 'jose',
		password: process.env.DB_PASSWORD || 'botinfy123',
		database: process.env.DB_NAME || 'botinfy_test',
		port: parseInt(process.env.DB_PORT || '3306')
	})
}

const server = new McpServer({
	name: 'SQL Database Query Tool (MySQL)',
	version: '1.1.0',
	description: 'A tool to execute read-only SQL queries against a MySQL database.'
})

// Fetch Product Tool
server.tool(
	'fetch-product',
	'Executes a read-only SQL query and returns the result as JSON.',
	{
		query: z
			.string()
			.describe(
				'The SQL query string to execute. Generate the SQL query based on the user\'s request (e.g., "SELECT * FROM shoes LIMIT 10").'
			)
	},
	async ({ query }) => {
		try {
			// 3. LA EJECUCIÓN ES UN POCO DIFERENTE: La respuesta tiene un formato distinto
			const [rows, fields] = await connection.query(query)

			const jsonResult = JSON.stringify(rows, null, 2)

			return {
				content: [
					{
						type: 'text',
						// text: `Query executed successfully. Result:\n\`\`\`json\n${jsonResult}\n\`\`\``
						text: jsonResult
					}
				]
			}
		} catch (error: any) {
			console.error('[ERROR] Failed to execute query:', error)

			return {
				content: [
					{
						type: 'text',
						text: `Error executing query: ${error.message}`
					}
				]
			}
		}
	}
)

// Add Product Tool
server.tool(
	'add-product',
	'Adds a new product to the shoes table.',
	{
		name: z.string().describe('The name of the product.'),
		category: z.string().describe('The category of the product.'),
		price: z.number().describe('The price of the product.')
	},

	async ({
		name,
		price,
		category
	}: {
		name: string
		price: number
		category: string
	}) => {
		try {
			const [rows, fields] = await connection.query(
				'INSERT INTO shoes (name, price, category) VALUES (?, ?, ?)',
				[name, price, category]
			)

			const jsonResult = JSON.stringify(rows, null, 2)

			return {
				content: [
					{
						type: 'text',
						// text: `Query executed successfully. Result:\n\`\`\`json\n${jsonResult}\n\`\`\``
						text: jsonResult
					}
				]
			}
		} catch (error: any) {
			console.error('[ERROR] Failed to add product:', error)
			return {
				content: [
					{
						type: 'text',
						text: `Error executing query: ${error.message}`
					}
				]
			}
		}
	}
)

// Update Product Tool
server.tool(
	'update-product',
	'Updates an existing product in the shoes table. If any field is not provided, it will remain unchanged.',
	{
		id: z.number().describe('The ID of the product to update.'),
		name: z.string().optional().describe('The new name of the product.'),
		category: z.string().optional().describe('The new category of the product.'),
		price: z.number().optional().describe('The new price of the product.')
	},

	async ({
		id,
		name,
		price,
		category
	}: {
		id: number
		name?: string
		price?: number
		category?: string
	}) => {
		try {
			const [rows, fields] = await connection.query(
				`UPDATE shoes SET ${name ? `name = '${name}'` : ''} ${
					category ? `, category = '${category}'` : ''
				} ${price ? `, price = ${price}` : ''} WHERE id = ${id}`
			)

			const jsonResult = JSON.stringify(rows, null, 2)

			return {
				content: [
					{
						type: 'text',
						// text: `Query executed successfully. Result:\n\`\`\`json\n${jsonResult}\n\`\`\``
						text: jsonResult
					}
				]
			}
		} catch (error: any) {
			console.error('[ERROR] Failed to update product:', error)
			return {
				content: [
					{
						type: 'text',
						text: `Error executing query: ${error.message}`
					}
				]
			}
		}
	}
)

// El resto del código para iniciar el servidor es exactamente el mismo...

async function startServer() {
	console.log('[INFO] Starting MCP MySQL Tool Server...')
	await initConnection()
	console.log('[INFO] Database connection established.')
	const transport = new StdioServerTransport()
	await server.connect(transport)
	console.log('[INFO] Server connected and listening on stdio.')
}

startServer()
