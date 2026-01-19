export const getClientSideURL = (): string => {
  return process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
}

export const getServerSideURL = (): string => {
  return process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
}