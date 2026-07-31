mkdir -p /var/log/lunarlane-tool && \
yum install -y nodejs && \
cd bazi-mcp && \
npm install && \
cp /opt/app/lunarlane-tool/misc/supervisord.d/lunarlane-tool.ini /etc/supervisord.d/lunarlane-tool.ini 
