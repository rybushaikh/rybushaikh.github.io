/* The roles, results, tools and projects on this site, as small tables. Shared by the Experience controls and the SQL playground. */
(function(){
  /* Four small tables. Every value comes from the roles and projects on this page. */
  var ROLES=[
    {id:1,org:'World Unity Inc.',short:'World Unity',title:'Board Member',start:'2026-11',end:null,industry:'Nonprofit',family:null},
    {id:2,org:'Honar',short:'Honar',title:'Co-Founder, Project Manager & Analyst',start:'2026-03',end:'2026-07',industry:'Marketplace',family:'PM'},
    {id:3,org:'Formula Foundry',short:'Formula Foundry',title:'Product Analyst',start:'2025-09',end:'2026-01',industry:'Software',family:'BA'},
    {id:4,org:'Phoenix Solutions Inc.',short:'Phoenix',title:'Business Data Analyst Consultant',start:'2025-05',end:null,industry:'Staffing & payroll',family:'BA'},
    {id:5,org:'Rebecca Everlene Trust Company',short:'Rebecca Everlene',title:'Data Analyst',start:'2024-10',end:'2025-05',industry:'Edtech',family:'DA'},
    {id:6,org:'TaxGPT.ca',short:'TaxGPT',title:'Data Analyst & Scientist (Intern)',start:'2023-10',end:'2024-05',industry:'AI & tax',family:'DS'},
    {id:7,org:'Northeastern University',short:'Northeastern',title:'Data Analyst (Capstone)',start:'2023-11',end:'2024-05',industry:'Higher education',family:'DA'},
    {id:8,org:'Textile Manufacturing Co.',short:'Textile',title:'Data & Business Analyst',start:'2021-03',end:'2022-08',industry:'Manufacturing',family:'DA'}
  ];
  /* role_id, metric, value, unit, direction */
  var METRICS=[
    [4,'project delivery time',25,'%','down'],[4,'ad-hoc report requests',50,'%','down'],[4,'weekly reporting effort',45,'%','down'],[4,'reporting accuracy',99,'%','level'],[4,'recurring data errors',90,'%','down'],[4,'self-service dashboards',4,'dashboards','count'],
    [5,'reporting turnaround',50,'%','down'],[5,'data accuracy',98,'%','level'],[5,'STEAM program support',25,'%','up'],[5,'organizations ingested',4000,'orgs','count'],[5,'platform users',10000,'users','count'],
    [6,'search relevance',40,'%','up'],[6,'retrieval efficiency',35,'%','up'],[6,'misclassification',15,'%','down'],[6,'manual cleaning time',45,'%','down'],[6,'executive reporting efficiency',30,'%','up'],[6,'user queries modelled',11500,'queries','count'],
    [8,'inventory waste',30,'%','down'],[8,'order processing time',25,'%','down'],[8,'margin per unit',2,'%','up'],[8,'post-lockdown business growth',40,'%','up'],
    [2,'MVP delivery',5,'months','count'],[2,'team size',30,'people','count'],[2,'sprints planned',15,'sprints','count'],[2,'KPIs defined',15,'KPIs','count'],
    [3,'AI session memory',5,'x','up'],[3,'stress tests run',200,'tests','count'],[3,'bugs logged',57,'bugs','count'],[3,'beta reviews analysed',1500,'reviews','count'],
    [7,'faculty profiles collected',2500,'profiles','count'],[7,'dashboard views',12,'views','count']
  ].map(function(m){return{role_id:m[0],metric:m[1],value:m[2],unit:m[3],direction:m[4]}});
  var PROJECTS=[
    {id:1,name:'Fear in the Headlines',domain:'Media and news',techniques:'MiniLM fear model, written codebook, statistics',headline:'3.35M headlines scored; kappa 0.93 on the sealed test',family:'DS',role_id:null},
    {id:2,name:'Medicare Claims Analytics Platform',domain:'Healthcare',techniques:'PostgreSQL schema, AWS Glue (PySpark), Athena, Power BI',headline:'857,563 claims; top 20% of patients drove 70.9% of spend',family:'DE',role_id:null},
    {id:3,name:'AML Transaction Risk Modeling',domain:'Financial crime',techniques:'Rule-based labels, Isolation Forest, XGBoost, fuzzy matching',headline:'ROC-AUC 0.99, on synthetic data',family:'DS',role_id:null},
    {id:4,name:'NU Sustainability & Climate Justice Dashboard',domain:'Higher education',techniques:'Selenium and BeautifulSoup crawler, R cleaning, Tableau',headline:'2,500+ profiles; 12 dashboard views',family:'DA',role_id:7},
    {id:5,name:'Retail Customer Segmentation',domain:'Retail',techniques:'RFM, clustering',headline:'90,000+ transactions into 5 customer tiers',family:'DA',role_id:null},
    {id:6,name:'Mental Health Predictive Analytics',domain:'Healthcare',techniques:'Logistic Regression, Random Forest',headline:'83% accuracy predicting depressive-disorder risk',family:'DS',role_id:null},
    {id:7,name:'Honar KPI dashboard',domain:'Marketplace',techniques:'15+ KPIs in 4 categories, React admin dashboard',headline:'Redirected marketing and joiner incentives; ranked cities by revenue',family:'BA',role_id:2},
    {id:8,name:'Noesis (in progress)',domain:'Memory engine',techniques:'Rule-based grammar parser, WordNet, hybrid recall',headline:'LoCoMo Recall@10 from .456 to .659',family:'DS',role_id:null}
  ];
  var RT={
    2:['Jira','React','Node.js','MySQL','AWS'],
    3:['A/B Testing','Excel'],
    4:['Power BI','SQL','Python','dbt'],
    5:['Python','SQL','Power BI','Excel','BeautifulSoup','pandas'],
    6:['LangChain','OpenAI API','RAG','NLP','Python','Airflow','Tableau','pandas','NumPy','NLTK','Seaborn'],
    7:['Python','Selenium','BeautifulSoup','R','Tableau'],
    8:['AWS','BigQuery','Snowflake','Power BI','Salesforce','Spark','dbt']
  },PT={
    1:['Python','PyTorch','MiniLM','pandas','Statistics'],
    2:['Python','pandas','SQL','PostgreSQL','AWS','AWS Glue','PySpark','Athena','scikit-learn','Power BI'],
    3:['Python','pandas','NumPy','scikit-learn','XGBoost','Isolation Forest','RapidFuzz','Seaborn'],
    5:['Python','RFM','Clustering'],
    6:['Python','pandas','NumPy','scikit-learn','Seaborn','Random Forest','Logistic Regression'],
    8:['Python','spaCy','WordNet','SQLite','MCP']
  };

  PROJECTS.forEach(function(p){p.tools=(p.role_id?RT[p.role_id]:PT[p.id])||[];p.industry=p.domain});
  window.CAREER={ROLES:ROLES,METRICS:METRICS,PROJECTS:PROJECTS,RT:RT,PT:PT};
})();
