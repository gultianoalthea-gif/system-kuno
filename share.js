process.env.TUNNEL = 'true';
process.env.TUNNEL_SUBDOMAIN = process.argv[2] || process.env.TUNNEL_SUBDOMAIN || 'inventory-share';
require('./server');
