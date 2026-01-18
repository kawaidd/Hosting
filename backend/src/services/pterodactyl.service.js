const axios = require('axios');

const pterodactylApi = axios.create({
  baseURL: process.env.PTERODACTYL_URL + '/api/application',
  headers: {
    'Authorization': `Bearer ${process.env.PTERODACTYL_API_KEY}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

const createUser = async (email, firstName, lastName) => {
  try {
    const response = await pterodactylApi.post('/users', {
      email,
      username: email.split('@')[0],
      first_name: firstName,
      last_name: lastName
    });
    return response.data.attributes;
  } catch (error) {
    if (error.response?.status === 422) {
      const users = await pterodactylApi.get('/users', { params: { filter: email } });
      if (users.data.data.length > 0) {
        return users.data.data[0].attributes;
      }
    }
    throw error;
  }
};

const createServer = async ({ name, userId, email, memory, disk, cpu, serverType, eggId }) => {
  try {
    const pteroUser = await createUser(email, 'User', String(userId));

    const serverConfig = {
      name,
      user: pteroUser.id,
      egg: eggId || getDefaultEggId(serverType),
      docker_image: getDockerImage(serverType),
      startup: getStartupCommand(serverType),
      environment: getEnvironmentVariables(serverType),
      limits: {
        memory,
        swap: 0,
        disk,
        io: 500,
        cpu
      },
      feature_limits: {
        databases: 2,
        backups: 1,
        allocations: 1
      },
      allocation: {
        default: await getAvailableAllocation()
      }
    };

    const response = await pterodactylApi.post('/servers', serverConfig);
    return response.data.attributes;
  } catch (error) {
    console.error('Pterodactyl API error:', error.response?.data || error.message);
    throw new Error('Failed to create server in Pterodactyl');
  }
};

const getServerStatus = async (serverId) => {
  try {
    const response = await pterodactylApi.get(`/servers/${serverId}`);
    return {
      status: response.data.attributes.status,
      suspended: response.data.attributes.suspended
    };
  } catch (error) {
    console.error('Failed to get server status:', error);
    return { status: 'unknown', suspended: false };
  }
};

const sendPowerAction = async (serverId, action) => {
  const clientApi = axios.create({
    baseURL: process.env.PTERODACTYL_URL + '/api/client',
    headers: {
      'Authorization': `Bearer ${process.env.PTERODACTYL_API_KEY}`,
      'Content-Type': 'application/json'
    }
  });

  await clientApi.post(`/servers/${serverId}/power`, { signal: action });
};

const deleteServer = async (serverId) => {
  await pterodactylApi.delete(`/servers/${serverId}`);
};

const getAvailableAllocation = async () => {
  const response = await pterodactylApi.get('/nodes/1/allocations');
  const available = response.data.data.find(a => !a.attributes.assigned);
  return available?.attributes.id || 1;
};

const getDefaultEggId = (serverType) => {
  const eggMap = {
    'minecraft': 1,
    'csgo': 2,
    'rust': 3,
    'vds': 15
  };
  return eggMap[serverType] || 1;
};

const getDockerImage = (serverType) => {
  const imageMap = {
    'minecraft': 'ghcr.io/pterodactyl/yolks:java_17',
    'csgo': 'ghcr.io/pterodactyl/games:source',
    'rust': 'ghcr.io/pterodactyl/games:rust',
    'vds': 'ghcr.io/pterodactyl/yolks:debian'
  };
  return imageMap[serverType] || 'ghcr.io/pterodactyl/yolks:debian';
};

const getStartupCommand = (serverType) => {
  const commandMap = {
    'minecraft': 'java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar server.jar',
    'csgo': './srcds_run -game csgo -console',
    'rust': './RustDedicated -batchmode',
    'vds': 'bash'
  };
  return commandMap[serverType] || 'bash';
};

const getEnvironmentVariables = (serverType) => {
  if (serverType === 'minecraft') {
    return {
      SERVER_JARFILE: 'server.jar',
      VANILLA_VERSION: 'latest'
    };
  }
  return {};
};

module.exports = {
  createServer,
  getServerStatus,
  sendPowerAction,
  deleteServer
};
